import { NextRequest, NextResponse } from "next/server";
import { formatLeadReportPlainText, generateLeadReport } from "../../../lib/leadReport";
import type { Opportunity, Vendor } from "../../../lib/types";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    opportunities?: Opportunity[];
    vendors?: Vendor[];
    minScore?: number;
    topPerOpportunity?: number;
    maxLeads?: number;
  };

  if (!body.opportunities || !body.vendors) {
    return NextResponse.json({ error: "Missing opportunities or vendors" }, { status: 400 });
  }

  const report = generateLeadReport(body.opportunities, body.vendors, {
    minScore: body.minScore,
    topPerOpportunity: body.topPerOpportunity,
    maxLeads: body.maxLeads
  });

  return NextResponse.json({ report, text: formatLeadReportPlainText(report) });
}
