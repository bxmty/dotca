import { NextResponse } from "next/server";
import { isEmailAddress, isMissingOrString } from "@/lib/formValidation";
import { formatE164Phone } from "@/lib/phone";
import { deliverLead } from "@/lib/lead-delivery";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { parseGa4CookieIds, sendConversionEvent } from "@/lib/ga4";
import { subscribeToMonthlyBrief } from "@/lib/resend-optin";
import * as Sentry from "@sentry/nextjs";
import { sendConfirmationEmail } from "@/lib/confirmation-email";
import { buildInstallUrl } from "@/lib/install-link";
import { splitFullName } from "@/lib/person-name";
import { SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/service-unavailable";

/**
 * This signup's signed /install link, or undefined when it cannot be signed
 * (LEAD_MAGNET_SIGNING_SECRET missing). The confirmation still sends; the
 * template's INSTALL_URL fallback applies.
 */
function tryBuildInstallUrl(email: string): string | undefined {
  try {
    return buildInstallUrl(email);
  } catch (error) {
    Sentry.captureMessage(
      `Onboarding install link not signed: ${(error as Error).message}`,
      "warning",
    );
    return undefined;
  }
}

export async function POST(request: Request) {
  try {
    // Parse the JSON request body
    let data;
    try {
      data = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Request body must be valid JSON" },
        { status: 400 },
      );
    }

    // Not isRecord: its type guard would turn every field below into unknown.
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      return NextResponse.json(
        { success: false, error: "Request body must be a JSON object" },
        { status: 400 },
      );
    }

    // Honeypot: the "website" field is hidden from humans. A filled value
    // means a bot — return success and send nothing.
    if (typeof data.website === "string" && data.website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    if (isRateLimited(getClientIp(request))) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many submissions. Please try again later.",
        },
        { status: 429 },
      );
    }

    // Validate required fields
    const requiredFields = [
      "companyName",
      "industry",
      "employeeCount",
      "contactName",
      "contactEmail",
      "contactPhone",
      "address",
      "city",
      "state",
      "zipCode",
    ];

    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing required fields: ${missingFields.join(", ")}`,
        },
        { status: 400 },
      );
    }

    // contactEmail and contactPhone have their own checks below
    const stringFields = [
      "companyName",
      "industry",
      "contactName",
      "address",
      "city",
      "state",
      "zipCode",
      "currentITProviders",
      "softwareUsed",
      "painPoints",
      "goals",
    ];
    const nonStringField = stringFields.find(
      (field) => !isMissingOrString(data[field]),
    );
    if (nonStringField) {
      return NextResponse.json(
        {
          success: false,
          error: `Field "${nonStringField}" must be a string`,
        },
        { status: 400 },
      );
    }

    if (
      typeof data.employeeCount !== "string" &&
      typeof data.employeeCount !== "number"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'Field "employeeCount" must be a string or number',
        },
        { status: 400 },
      );
    }

    if (
      typeof data.contactEmail !== "string" ||
      !isEmailAddress(data.contactEmail)
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address" },
        { status: 400 },
      );
    }

    // Normalised once here; everything below uses the trimmed address.
    const email = data.contactEmail.trim();

    if (typeof data.contactPhone !== "string") {
      return NextResponse.json(
        { success: false, error: 'Field "contactPhone" must be a string' },
        { status: 400 },
      );
    }

    // Basic phone validation
    const phoneDigits = data.contactPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid phone number with at least 10 digits",
        },
        { status: 400 },
      );
    }

    // Same-origin fetch from the onboarding form carries the GA cookies
    // automatically — no client-side change needed to attribute this signup.
    const { clientId: gaClientId, sessionId: gaSessionId } = parseGa4CookieIds(
      request.headers.get("cookie"),
    );

    // Every submitted field, shared by the Syncro ticket description and the
    // webmaster email so the two sinks always carry the same lead
    const leadFields = {
      "Contact name": data.contactName,
      Email: email,
      Phone: data.contactPhone,
      Company: data.companyName,
      Industry: data.industry,
      "Employee count": String(data.employeeCount),
      Address: data.address,
      City: data.city,
      "Province/State": data.state,
      "Postal code": data.zipCode,
      "Current IT providers": data.currentITProviders || "",
      "Software used": data.softwareUsed || "",
      "Pain points": data.painPoints || "",
      Goals: data.goals || "",
    };
    const phone = formatE164Phone(data.contactPhone) ?? data.contactPhone;

    // Validation is done; from here on the lead exists. Syncro (PSA lead)
    // and the webmaster email (Resend) fire in parallel, and the submission
    // succeeds if either lands — see the redundancy matrix in the PRD.
    const { isDelivered } = await deliverLead({
      lead: {
        formType: "Onboarding",
        name: data.contactName,
        email,
        phone,
        company: data.companyName,
        fields: leadFields,
        hasOptedInToBrief: data.wantsBrief === true,
      },
      failureSummary: "Onboarding delivery failure",
      // sendConversionEvent never throws — it swallows and reports its own
      // failures — and is settled alongside the sinks, so a Measurement
      // Protocol outage can't affect the submission outcome below.
      // No value param: sign_up carries no monetary value, and a placeholder
      // would inflate Google Ads-imported conversion value.
      alongside: [
        sendConversionEvent({
          name: "sign_up",
          clientId: gaClientId,
          sessionId: gaSessionId,
        }),
      ],
    });

    const contactName = splitFullName(String(data.contactName));

    // A 503 sends neither the confirmation nor the brief opt-in: the lead
    // may not exist, and the visitor has been told the submission failed.
    if (!isDelivered) {
      return NextResponse.json(
        {
          success: false,
          error: SERVICE_UNAVAILABLE_MESSAGE,
        },
        { status: 503 },
      );
    }

    // The day-0 confirmation (with the /install link) goes to every signup
    // whose lead landed, opted in or not, and sits outside the delivery
    // matrix: a failed send is a Sentry warning inside sendConfirmationEmail,
    // never a failed submission.
    await sendConfirmationEmail({
      formType: "onboarding",
      email,
      firstName: contactName.firstName,
      installUrl: tryBuildInstallUrl(email),
    });

    // The brief opt-in sits outside the delivery matrix: only an explicit
    // true subscribes (never inferred), and a failed write is a Sentry
    // warning inside subscribeToMonthlyBrief, never a failed submission.
    if (data.wantsBrief === true) {
      await subscribeToMonthlyBrief({
        email,
        ...contactName,
        source: "onboarding",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Onboarding data received successfully",
    });
  } catch (error) {
    // Error processing data
    console.error("Onboarding form submission error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process onboarding data" },
      { status: 500 },
    );
  }
}
