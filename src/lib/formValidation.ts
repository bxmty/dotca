// Checks shared by the contact, checkout, onboarding and lead-magnet forms
// (isEmailAddress is also the lead-magnet capture route's server-side check).
// Errors are worded as the fix (Component Spec, forms).

// The same pattern the contact, subscription and onboarding APIs apply
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INCOMPLETE_EMAIL_MESSAGE =
  "enter the full address, like dana@company.ca";

/** Shown when a submit fails and the server gives no reason. */
export const SUBMIT_FAILED_MESSAGE =
  "Something went wrong. Please try again in a moment.";

export function isEmailAddress(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function isMissingOrString(
  value: unknown,
): value is string | null | undefined {
  return value === undefined || value === null || typeof value === "string";
}

function hasStringValues<Field extends string>(
  record: Record<string, unknown>,
  fields: readonly Field[],
): record is Record<Field, string> {
  return fields.every((field) => typeof record[field] === "string");
}

/**
 * The listed fields of a parsed request body as strings, a missing or null one
 * as "". Any other type fails, naming the first such field in list order.
 */
export function parseStringFields<Field extends string>(
  body: Record<string, unknown>,
  fields: readonly Field[],
): { ok: true; values: Record<Field, string> } | { ok: false; error: string } {
  const values: Record<string, unknown> = Object.fromEntries(
    fields.map((field) => [field, body[field] ?? ""]),
  );
  if (hasStringValues(values, fields)) {
    return { ok: true, values };
  }
  const invalidField = fields.find(
    (field) => typeof values[field] !== "string",
  );
  return { ok: false, error: `Field "${invalidField}" must be a string` };
}

/** A copy of a field-error map without the given fields' errors. */
export function omitFieldErrors<Field extends string>(
  errors: Partial<Record<Field, string>>,
  fields: readonly Field[],
): Partial<Record<Field, string>> {
  const remaining = { ...errors };
  fields.forEach((field) => delete remaining[field]);
  return remaining;
}
