import {
  resolveGa4Environment,
  resolveGa4MeasurementId,
} from "@/lib/ga4Cookies";

describe("GA measurement-ID resolution", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_PRODUCTION_GA_ID: "G-PROD",
      NEXT_PUBLIC_STAGING_GA_ID: "G-STAGING",
      NEXT_PUBLIC_DEV_GA_ID: "G-DEV",
    };
    delete process.env.NEXT_PUBLIC_ENVIRONMENT;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it.each([
    ["production", "production", "G-PROD"],
    ["staging", "staging", "G-STAGING"],
    ["development", "development", "G-DEV"],
    ["qa", "development", "G-DEV"], // unknown value
  ])(
    "resolves NEXT_PUBLIC_ENVIRONMENT=%s to %s and its ID",
    (value, environment, measurementId) => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = value;

      expect(resolveGa4Environment()).toBe(environment);
      expect(resolveGa4MeasurementId()).toBe(measurementId);
    },
  );

  it("treats an unset environment as development", () => {
    expect(resolveGa4Environment()).toBe("development");
    expect(resolveGa4MeasurementId()).toBe("G-DEV");
  });

  it.each([
    ["production", "NEXT_PUBLIC_PRODUCTION_GA_ID"],
    ["staging", "NEXT_PUBLIC_STAGING_GA_ID"],
    ["development", "NEXT_PUBLIC_DEV_GA_ID"],
  ])(
    "returns undefined for %s when its ID is unset, without falling back",
    (environment, idVar) => {
      process.env.NEXT_PUBLIC_ENVIRONMENT = environment;
      delete process.env[idVar];

      expect(resolveGa4MeasurementId()).toBeUndefined();
    },
  );

  it("resolves the ID for an explicitly passed environment", () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = "production";

    expect(resolveGa4MeasurementId("staging")).toBe("G-STAGING");
  });

  it("reads env vars at call time, not at import", () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = "staging";
    expect(resolveGa4MeasurementId()).toBe("G-STAGING");

    process.env.NEXT_PUBLIC_ENVIRONMENT = "production";
    expect(resolveGa4MeasurementId()).toBe("G-PROD");
  });
});
