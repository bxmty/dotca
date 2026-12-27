import { readFileSync } from "fs";
import { join } from "path";

/**
 * The scan is report-only and must stay away from deploy secrets: nothing waits
 * for it, and its scanner is pinned by digest.
 */
const workflow = readFileSync(
  join(__dirname, "..", "..", ".github/workflows/deploy.yml"),
  "utf8",
);
const scanJob = workflow.slice(
  workflow.indexOf("\n  scan-image:"),
  workflow.indexOf("\n  deploy:"),
);

describe("deploy workflow image scan", () => {
  it("scans the pushed digest with a digest-pinned Trivy", () => {
    expect(scanJob).toMatch(/docker:\/\/aquasec\/trivy:[\d.]+@sha256:\w{64}/);
    expect(scanJob).toContain(
      "@${{ needs.quality-and-build.outputs.image_digest }}",
    );
  });

  it("reports to the Security tab without failing on findings", () => {
    expect(scanJob).toContain("github/codeql-action/upload-sarif@");
    expect(scanJob).toContain("--scanners vuln");
    expect(scanJob).not.toContain("--exit-code");
  });

  it("gets no deploy secrets and blocks no other job", () => {
    expect(scanJob.match(/secrets\.\w+/g)).toEqual(["secrets.GITHUB_TOKEN"]);
    expect(workflow).not.toMatch(/needs:.*scan-image/);
  });
});
