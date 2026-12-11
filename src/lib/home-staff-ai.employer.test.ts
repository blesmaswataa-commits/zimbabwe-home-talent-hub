import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const aiSource = readFileSync(resolve(root, "src/lib/home-staff-ai.functions.ts"), "utf8");
const authSource = readFileSync(resolve(root, "src/routes/auth.tsx"), "utf8");
const interviewForm = readFileSync(resolve(root, "src/components/site/interview-form.tsx"), "utf8");
const workerProfile = readFileSync(resolve(root, "src/routes/workers.$workerId.tsx"), "utf8");
const publicSystem = aiSource.match(/const PUBLIC_SYSTEM = `([\s\S]*?)`;/)?.[1] ?? "";

describe("HomeStaff AI employer guidance regression suite", () => {
  it("documents the real employer account signup route and account type", () => {
    expect(publicSystem).toContain("/auth");
    expect(publicSystem).toContain("Hire workers");
    expect(authSource).toContain('["employer", "Hire workers"');
  });

  it("directs employers to the existing vacancy creation and management pages", () => {
    expect(publicSystem).toContain("/post-job");
    expect(publicSystem).toContain("/my-vacancies");
    expect(publicSystem).toContain("/auth?next=post-job");
    expect(existsSync(resolve(root, "src/routes/_authenticated/post-job.tsx"))).toBe(true);
    expect(existsSync(resolve(root, "src/routes/_authenticated/my-vacancies.tsx"))).toBe(true);
  });

  it("directs employers to the existing applications page", () => {
    expect(publicSystem).toContain("/applications");
    expect(existsSync(resolve(root, "src/routes/_authenticated/applications.tsx"))).toBe(true);
  });

  it("describes worker discovery and profile-based contact accurately", () => {
    expect(publicSystem).toContain("/workers");
    expect(workerProfile).toContain("Message privately");
    expect(workerProfile).toContain("t(\"profile.requestInterview\")");
    expect(workerProfile).toContain("getWorkerContact");
  });

  it("requires sign-in before an interview request and links to interview management", () => {
    expect(publicSystem).toContain("/interviews");
    expect(interviewForm).toContain('to="/auth"');
    expect(interviewForm).toContain("if (!signedIn)");
    expect(interviewForm).toContain('to="/interviews"');
    expect(existsSync(resolve(root, "src/routes/_authenticated/interviews.tsx"))).toBe(true);
  });

  it("prevents the chatbot from claiming it can hire or book interviews itself", () => {
    expect(publicSystem).toContain("Do not claim that an application can be submitted to a worker profile");
    expect(publicSystem).toContain("interview is automatically booked");
    expect(publicSystem).toContain("makes the hiring decision outside the AI chatbot");
  });

  it("retains privacy, anti-fabrication, and payment safety rules", () => {
    expect(publicSystem).toContain("Never invent a policy");
    expect(publicSystem).toContain("Do not disclose private worker/employer information");
    expect(publicSystem).toContain("Never reveal, repeat, infer, or provide any EcoCash");
    expect(publicSystem).toContain("official in-account Billing/Payments flow");
  });
});
