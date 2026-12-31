import { NextResponse } from "next/server";
import {
  isEmailAddress,
  isMissingOrString,
  parseStringFields,
} from "@/lib/formValidation";
import { isRecord } from "@/lib/isRecord";
import { formatE164Phone } from "@/lib/phone";
import { deliverLead } from "@/lib/lead-delivery";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";
import { parseGa4CookieIds, sendConversionEvent } from "@/lib/ga4";
import { subscribeToMonthlyBrief } from "@/lib/resend-optin";
import { sendConfirmationEmail } from "@/lib/confirmation-email";
import { splitFullName } from "@/lib/person-name";
import { SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/service-unavailable";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      );
    }

    // A non-object body has no fields, so it fails the required checks below
    const submittedFields = isRecord(body) ? body : {};
    const { employeeCount, website, wantsBrief } = submittedFields;

    // Honeypot: the "website" field is hidden from humans. A filled value
    // means a bot — return success and send nothing.
    if (typeof website === "string" && website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    if (isRateLimited(getClientIp(request))) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 },
      );
    }

    // Reject non-string values up front so they surface as 400s, not 500s
    const parsed = parseStringFields(submittedFields, [
      "name",
      "firstName",
      "lastName",
      "email",
      "phone",
      "company",
      "address",
      "city",
      "state",
      "zip",
      "plan",
      "billingCycle",
    ]);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }
    const {
      name,
      firstName,
      lastName,
      email: rawEmail,
      phone,
      company,
      address,
      city,
      state,
      zip,
      plan,
      billingCycle,
    } = parsed.values;

    if (
      !isMissingOrString(employeeCount) &&
      typeof employeeCount !== "number"
    ) {
      return NextResponse.json(
        { error: 'Field "employeeCount" must be a string or number' },
        { status: 400 },
      );
    }

    // Normalised once here; everything below uses the trimmed address.
    const email = rawEmail.trim();

    // Determine full name based on input
    const fullName =
      name || (firstName && lastName ? `${firstName} ${lastName}` : firstName);

    // Validate required fields
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!fullName) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    if (!isEmailAddress(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 },
      );
    }

    const formattedPhone = formatE164Phone(phone);
    if (!formattedPhone) {
      return NextResponse.json(
        { error: "Please enter a valid phone number" },
        { status: 400 },
      );
    }

    // Same-origin fetch from the contact form carries the GA cookies
    // automatically — no client-side change needed to attribute this lead.
    const { clientId: gaClientId, sessionId: gaSessionId } = parseGa4CookieIds(
      request.headers.get("cookie"),
    );

    // Every submitted field, shared by the Syncro ticket description and the
    // webmaster email so the two sinks always carry the same lead
    const leadFields = {
      Name: fullName,
      Email: email,
      Phone: formattedPhone,
      Company: company,
      Address: address,
      City: city,
      "Province/State": state,
      "Postal code": zip,
      Plan: plan,
      "Billing cycle": billingCycle,
      "Employee count": employeeCount ? employeeCount.toString() : "",
    };

    // Validation is done; from here on the lead exists. Syncro (PSA lead)
    // and the webmaster email (Resend) fire in parallel, and the submission
    // succeeds if either lands — see the redundancy matrix in the PRD.
    // Syncro has no validation rejection we can map to a 400 (a 4xx there is
    // our payload, not the visitor's), so validation stays route-side above.
    const { isDelivered } = await deliverLead({
      lead: {
        formType: "Contact",
        name: fullName,
        email,
        phone: formattedPhone,
        company,
        fields: leadFields,
        hasOptedInToBrief: wantsBrief === true,
      },
      failureSummary: "Contact form delivery failure",
      // sendConversionEvent never throws — it swallows and reports its own
      // failures — and is settled alongside the sinks, so a Measurement
      // Protocol outage can't affect the submission outcome below.
      alongside: [
        sendConversionEvent({
          name: "generate_lead",
          clientId: gaClientId,
          sessionId: gaSessionId,
        }),
      ],
    });

    // Separate first/last fields win; otherwise split the single name field
    const fullNameParts = splitFullName(fullName);
    const submitterName = {
      firstName: firstName || fullNameParts.firstName,
      lastName: lastName || fullNameParts.lastName,
    };

    // A 503 sends neither the confirmation nor the brief opt-in: the lead
    // may not exist, and the visitor has been told the submission failed.
    if (!isDelivered) {
      return NextResponse.json(
        {
          error: SERVICE_UNAVAILABLE_MESSAGE,
        },
        { status: 503 },
      );
    }

    // The day-0 confirmation goes to every submitter whose lead landed,
    // opted in or not, and sits outside the delivery matrix: a failed send
    // is a Sentry warning inside sendConfirmationEmail, never a failed
    // submission.
    await sendConfirmationEmail({
      formType: "contact",
      email,
      firstName: submitterName.firstName,
    });

    // The brief opt-in sits outside the delivery matrix: only an explicit
    // true subscribes (never inferred), and a failed write is a Sentry
    // warning inside subscribeToMonthlyBrief, never a failed submission.
    if (wantsBrief === true) {
      await subscribeToMonthlyBrief({
        email,
        ...submitterName,
        source: "contact",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    // Error occurred during form submission
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { error: "Failed to process contact form" },
      { status: 500 },
    );
  }
}
