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

/** A copy of a field-error map without the given fields' errors. */
export function omitFieldErrors<Field extends string>(
  errors: Partial<Record<Field, string>>,
  fields: readonly Field[],
): Partial<Record<Field, string>> {
  const remaining = { ...errors };
  fields.forEach((field) => delete remaining[field]);
  return remaining;
}
