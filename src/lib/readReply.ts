import { isRecord } from "@/lib/isRecord";

/** An API reply read from unchecked JSON; a body that isn't an object is empty. */
export function readReply(body: unknown) {
  const fields: Record<string, unknown> = isRecord(body) ? body : {};
  const { error, message } = fields;
  return {
    fields,
    error: typeof error === "string" ? error : undefined,
    message: typeof message === "string" ? message : undefined,
  };
}
