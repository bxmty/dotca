/**
 * @jest-environment @stryker-mutator/jest-runner/jest-env/node
 */
import { initGA } from "@/lib/gtag";

describe("gtag.ts during server rendering", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_ENVIRONMENT: "production",
      NEXT_PUBLIC_PRODUCTION_GA_ID: "GA-PRODUCTION-ID",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns from initGA without touching window", () => {
    expect(typeof window).toBe("undefined");
    expect(() => initGA()).not.toThrow();
  });
});
