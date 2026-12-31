import { getErrorMessage } from "@/lib/errorMessage";
import { readReply } from "@/lib/readReply";

describe("readReply", () => {
  it("reads the text fields of an API reply", () => {
    expect(readReply({ error: "Nope", message: "Hi", id: 1 })).toEqual({
      fields: { error: "Nope", message: "Hi", id: 1 },
      error: "Nope",
      message: "Hi",
    });
  });

  it.each([null, "text", [1], { error: { code: 1 }, message: 2 }])(
    "finds no text in %p",
    (body) => {
      const { error, message } = readReply(body);

      expect(error).toBeUndefined();
      expect(message).toBeUndefined();
    },
  );
});

describe("getErrorMessage", () => {
  it("takes an Error's message and stringifies anything else", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom");
    expect(getErrorMessage(42)).toBe("42");
  });
});
