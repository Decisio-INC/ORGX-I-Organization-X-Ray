import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

function findBrowserExecutable(): string | undefined {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p));
}

async function waitForServer(url: string): Promise<void> {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server did not start in time");
}

async function main() {
  const port = 3110;
  const baseUrl = `http://127.0.0.1:${port}`;
  const dbPath = path.join(process.cwd(), "data", "orgx-e2e-browser.sqlite");
  for (const suffix of ["", "-wal", "-shm"]) {
    if (existsSync(`${dbPath}${suffix}`)) rmSync(`${dbPath}${suffix}`, { force: true });
  }

  const server = spawn(
    process.execPath,
    [path.join("node_modules", "next", "dist", "bin", "next"), "start", "-p", String(port)],
    {
      env: { ...process.env, ORGX_SQLITE_PATH: dbPath },
      stdio: "ignore",
    }
  );

  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });

  try {
    await waitForServer(`${baseUrl}/api/health`);

    // 1. Mobile layout & semantic landmark verification
    const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await mobilePage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    const mobileMetrics = await mobilePage.evaluate(() => ({
      h1Count: document.querySelectorAll("h1").length,
      mainCount: document.querySelectorAll("main").length,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
    }));
    assert.equal(mobileMetrics.h1Count, 1);
    assert.equal(mobileMetrics.mainCount, 1);
    assert.equal(mobileMetrics.overflowX, false, "Mobile home page must not overflow horizontally");
    await mobilePage.close();

    // 2. Full desktop customer journey
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

    // Sign up
    await page.goto(`${baseUrl}/auth/sign-up`, { waitUntil: "networkidle" });
    await page.fill("#full-name", "E2E Founder");
    await page.fill("#role-title", "CEO");
    await page.fill("#signup-email", "e2e-browser@orgx.test");
    await page.fill("#signup-password", "StrongPass123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/onboarding", { timeout: 15_000 });

    // Onboarding
    await page.fill("#org-name", "E2E Adaptive Corp");
    await page.fill("#industry", "AI Systems");
    await page.fill("#primary-challenge", "Founder approval bottlenecks and manual reporting.");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/assessments/*", { timeout: 15_000 });

    // Answer Dimension 1, save draft, jump to Dimension 6, and submit
    await page.click("#str_role_clarity_opt_4");
    await page.click("#str_founder_dependency_opt_5");
    await page.click('button:has-text("Save Draft")');
    await page.waitForSelector('p[role="status"]');

    // Navigate to Dimension 6
    await page.click('button:has-text("AI Readiness")');
    await page.click("#ai_data_readiness_opt_4");
    await page.click('button:has-text("Submit & Compute Organization X-Ray")');
    await page.waitForURL("**/assessments/*/results", { timeout: 20_000 });
    await page.waitForSelector('h1:has-text("E2E Adaptive Corp")', { timeout: 15_000 });
    const resultsHeading = await page.textContent("h1");
    assert.ok(resultsHeading?.includes("E2E Adaptive Corp"));
    assert.ok((await page.locator('svg[role="img"]').count()) >= 1);

    // Product 0: ORGX Free Health Check (5-Minute Check + Lead Capture + Mini-Dashboard)
    await page.goto(`${baseUrl}/health-check`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Preview My Preliminary Score")');
    await page.fill("#hc-email", "hc-e2e@orgx.test");
    await page.fill("#hc-company", "HealthCheck Corp");
    await page.click('button:has-text("Unlock Free Mini-Dashboard")');
    await page.waitForSelector('h3:has-text("Three Principal Friction Signals Detected")', { timeout: 10_000 });

    // Dashboard & ORGX Intelligence Upgrade
    await page.goto(`${baseUrl}/dashboard`, { waitUntil: "networkidle" });
    await page.click('button:has-text("ORGX Intelligence ($299/mo)")');
    await page.waitForSelector('p[role="status"]', { timeout: 10_000 });

    // Product 2: Future of Work Radar Briefing Synthesis
    await page.goto(`${baseUrl}/radar`, { waitUntil: "networkidle" });
    await page.waitForSelector('button:has-text("Synthesize Radar Briefing")', { timeout: 10_000 });
    await page.click('button:has-text("Synthesize Radar Briefing")');
    await page.waitForSelector('h3:has-text("Recent Organization Briefings")', { timeout: 10_000 });

    // Product 3: Video-to-Intelligence Extraction
    await page.goto(`${baseUrl}/media-intelligence`, { waitUntil: "networkidle" });
    await page.waitForSelector("#media-title", { timeout: 10_000 });
    await page.fill("#media-title", "E2E Scaling Org Design Webinar");
    await page.fill(
      "#media-transcript",
      "Scaling companies suffer when reversible decisions require CEO approval and manual reporting consumes engineering capacity."
    );
    await page.check("#media-auth-rights");
    await page.click('button:has-text("Extract Organizational Intelligence")');
    await page.waitForSelector('h3:has-text("E2E Scaling Org Design Webinar")', { timeout: 10_000 });

    // Product 4: AI Readiness Assessment
    await page.goto(`${baseUrl}/ai-readiness`, { waitUntil: "networkidle" });
    await page.waitForSelector("#data_apis_r_4", { timeout: 10_000 });
    await page.click("#data_apis_r_4");
    await page.click("#sec_boundaries_r_1");
    await page.click('button:has-text("Compute AI Readiness & Pilot Blueprint")');
    await page.waitForSelector('h2:has-text("Latest AI Readiness Scorecard")', { timeout: 10_000 });

    // Product 5: AI Organization Designer
    await page.goto(`${baseUrl}/org-designer`, { waitUntil: "networkidle" });
    await page.waitForSelector('button:has-text("Generate 3 Operating Model Options")', { timeout: 10_000 });
    await page.click('button:has-text("Generate 3 Operating Model Options")');
    await page.waitForSelector('h3:has-text("Model A: Outcome-Aligned Value Stream Squads")', { timeout: 10_000 });

    // Product 6: Human-Agent Team Simulator
    await page.goto(`${baseUrl}/team-simulator`, { waitUntil: "networkidle" });
    await page.waitForSelector('button:has-text("Run Human-Agent Team Simulation")', { timeout: 10_000 });
    await page.click('button:has-text("Run Human-Agent Team Simulation")');
    await page.waitForSelector('caption:has-text("Simulated Human-Agent Responsibility Matrix")', { timeout: 10_000 });

    // Product 7: AI Automation ROI Calculator
    await page.goto(`${baseUrl}/roi-calculator`, { waitUntil: "networkidle" });
    await page.waitForSelector('button:has-text("Calculate Automation ROI & Payback")', { timeout: 10_000 });
    await page.click('button:has-text("Calculate Automation ROI & Payback")');
    await page.waitForSelector('caption:has-text("ROI Sensitivity Scenarios")', { timeout: 10_000 });

    // Product 8: Strategic Futures Simulator
    await page.goto(`${baseUrl}/futures-simulator`, { waitUntil: "networkidle" });
    await page.waitForSelector('button:has-text("Simulate 4 Strategic Futures")', { timeout: 10_000 });
    await page.click('button:has-text("Simulate 4 Strategic Futures")');
    await page.waitForSelector('h2:has-text("Baseline Organizational Resilience:")', { timeout: 10_000 });

    // Admin Autonomous Ops Console
    await page.goto(`${baseUrl}/admin`, { waitUntil: "networkidle" });
    await page.click('button:has-text("Run Autonomous Ops Cycle")');
    await page.waitForSelector('button:has-text("Approve")', { timeout: 10_000 });
    await page.click('button:has-text("Approve")');

    console.log("E2E_BROWSER_ALL_PASSED");
  } finally {
    await browser.close();
    server.kill();
    await new Promise((r) => setTimeout(r, 400));
    for (const suffix of ["", "-wal", "-shm"]) {
      if (existsSync(`${dbPath}${suffix}`)) {
        try {
          rmSync(`${dbPath}${suffix}`, { force: true });
        } catch {
          // ignore lock cleanup
        }
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
