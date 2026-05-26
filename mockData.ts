import { NextRequest, NextResponse } from "next/server";
import { formatLeadReportHtml, formatLeadReportPlainText, generateLeadReport } from "../../../../lib/leadReport";
import { sampleVendors } from "../../../../lib/mockData";
import { fetchOpportunitiesFromSam } from "../../../../lib/sam";
import type { Vendor } from "../../../../lib/types";

export const dynamic = "force-dynamic";

function numberEnv(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

function readVendors(): Vendor[] {
  const raw = process.env.LEAD_REPORT_VENDORS_JSON;
  if (!raw) return sampleVendors;

  try {
    const parsed = JSON.parse(raw) as Vendor[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : sampleVendors;
  } catch {
    return sampleVendors;
  }
}

async function sendWithResend(input: { to: string; from: string; subject: string; html: string; text: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Resend email failed (${response.status}): ${text.slice(0, 600)}`);
  }

  return response.json();
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized cron request" }, { status: 401 });
  }

  const vendors = readVendors();
  const sam = await fetchOpportunitiesFromSam({
    limit: process.env.LEAD_REPORT_SAM_LIMIT || "50",
    keyword: process.env.LEAD_REPORT_KEYWORD,
    naics: process.env.LEAD_REPORT_NAICS,
    setAside: process.env.LEAD_REPORT_SET_ASIDE,
    agency: process.env.LEAD_REPORT_AGENCY
  });

  const report = generateLeadReport(sam.opportunities, vendors, {
    minScore: numberEnv("LEAD_REPORT_MIN_SCORE", 50),
    topPerOpportunity: numberEnv("LEAD_REPORT_TOP_PER_OPPORTUNITY", 3),
    maxLeads: numberEnv("LEAD_REPORT_MAX_LEADS", 10)
  });

  const text = formatLeadReportPlainText(report);
  const html = formatLeadReportHtml(report);
  const to = process.env.LEAD_REPORT_TO;
  const from = process.env.LEAD_REPORT_FROM;

  if (!to || !from || !process.env.RESEND_API_KEY) {
    return NextResponse.json({
      mode: sam.mode,
      warning: sam.warning,
      emailSent: false,
      setupNeeded: "Set RESEND_API_KEY, LEAD_REPORT_TO, and LEAD_REPORT_FROM to email this report automatically.",
      report,
      text
    });
  }

  const emailResult = await sendWithResend({
    to,
    from,
    subject: `GovCon lead report: ${report.leads.length} qualified leads`,
    html,
    text
  });

  return NextResponse.json({
    mode: sam.mode,
    warning: sam.warning,
    emailSent: true,
    emailResult,
    report
  });
}
