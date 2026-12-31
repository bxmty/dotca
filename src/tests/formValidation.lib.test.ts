import {
  isEmailAddress,
  omitFieldErrors,
  parseStringFields,
} from "@/lib/formValidation";

describe("isEmailAddress", () => {
  it.each(["dana@company.ca", "  dana@company.ca  "])("accepts %p", (value) => {
    expect(isEmailAddress(value)).toBe(true);
  });

  it.each([
    "",
    "dana@",
    "dana@company",
    "dana company@x.ca",
    "x a@b.ca",
    "a@b.ca x",
    "a@b.c@",
  ])("rejects %p", (value) => {
    expect(isEmailAddress(value)).toBe(false);
  });
});

describe("omitFieldErrors", () => {
  it("drops only the given fields and leaves the original intact", () => {
    const errors = { city: "enter your city", zip: "enter your postal code" };

    expect(omitFieldErrors(errors, ["city"])).toEqual({
      zip: "enter your postal code",
    });
    expect(errors).toHaveProperty("city");
  });
});

describe("parseStringFields", () => {
  it("returns the listed fields as strings, missing and null as empty", () => {
    expect(
      parseStringFields({ a: "x", b: null, other: 1 }, ["a", "b", "c"]),
    ).toEqual({ ok: true, values: { a: "x", b: "", c: "" } });
  });

  it("names the first listed field that is not a string", () => {
    expect(parseStringFields({ a: "x", b: 0, c: {} }, ["a", "b", "c"])).toEqual(
      { ok: false, error: 'Field "b" must be a string' },
    );
  });
});
