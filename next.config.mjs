import type { MatchResult, Opportunity, Vendor } from "./types";

const CERT_TO_SET_ASIDE: Record<string, string[]> = {
  "8a": ["8A", "8(A)", "8A COMPETITIVE", "8A SOLE SOURCE"],
  "HUBZone": ["HUBZONE"],
  "SDVOSB": ["SERVICE-DISABLED", "SDVOSB"],
  "WOSB": ["WOSB", "WOMEN-OWNED", "ECONOMICALLY DISADVANTAGED WOMEN-OWNED"],
  "Small Business": ["SMALL BUSINESS", "TOTAL SMALL BUSINESS", "SBA"]
};

function normalize(value?: string) {
  return (value || "").toUpperCase().trim();
}

export function scoreVendorForOpportunity(vendor: Vendor, opportunity: Opportunity): MatchResult {
  let score = 0;
  const reasons: string[] = [];
  const risks: string[] = [];

  const oppNaics = normalize(opportunity.naicsCode);
  const vendorNaics = vendor.naicsCodes.map(normalize);
  const setAside = normalize(`${opportunity.setAside || ""} ${opportunity.setAsideCode || ""}`);
  const agency = normalize(opportunity.agency);

  if (oppNaics && vendorNaics.includes(oppNaics)) {
    score += 45;
    reasons.push(`Exact NAICS match: ${opportunity.naicsCode}`);
  } else if (oppNaics && vendorNaics.some((n) => n.slice(0, 4) === oppNaics.slice(0, 4))) {
    score += 25;
    reasons.push(`Related NAICS family match: ${opportunity.naicsCode}`);
  } else if (oppNaics) {
    risks.push(`No listed NAICS match for ${opportunity.naicsCode}`);
  }

  const certMatches = vendor.certifications.filter((cert) => {
    const terms = CERT_TO_SET_ASIDE[cert] || [];
    return terms.some((term) => setAside.includes(term));
  });

  if (certMatches.length > 0) {
    score += 30;
    reasons.push(`Set-aside/certification fit: ${certMatches.join(", ")}`);
  } else if (setAside) {
    risks.push(`No obvious certification match for set-aside: ${opportunity.setAside || opportunity.setAsideCode}`);
  }

  const agencyMatch = vendor.pastAgencies.find((past) => agency.includes(normalize(past)) || normalize(past).includes(agency));
  if (agencyMatch) {
    score += 20;
    reasons.push(`Past agency experience with ${agencyMatch}`);
  }

  if (opportunity.responseDeadline) {
    const deadline = new Date(opportunity.responseDeadline);
    if (!Number.isNaN(deadline.getTime())) {
      const days = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (days >= 10) {
        score += 5;
        reasons.push(`${days} days until response deadline`);
      } else if (days >= 0) {
        risks.push(`Tight deadline: ${days} days left`);
      }
    }
  }

  if (reasons.length === 0) {
    risks.push("Low-confidence match. Add more vendor NAICS, certifications, or agency history.");
  }

  return {
    vendor,
    score: Math.min(100, score),
    reasons,
    risks
  };
}

export function topMatches(vendors: Vendor[], opportunity: Opportunity, count = 3): MatchResult[] {
  return vendors
    .map((vendor) => scoreVendorForOpportunity(vendor, opportunity))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

export function draftOutreachEmail(opportunity: Opportunity, match: MatchResult) {
  const vendor = match.vendor;
  const subject = `Potential fit: ${opportunity.title}`;
  const reasons = match.reasons.length > 0 ? match.reasons.join("; ") : "your capabilities appear to line up with this opportunity";
  const deadline = opportunity.responseDeadline || "the listed SAM.gov response deadline";

  const body = `Hi ${vendor.contactName || "there"},\n\nI came across a federal contract opportunity that looks like it could be a strong fit for ${vendor.name}.\n\nOpportunity: ${opportunity.title}\nAgency: ${opportunity.agency || "Not listed"}\nNAICS: ${opportunity.naicsCode || "Not listed"}\nSet-aside: ${opportunity.setAside || opportunity.setAsideCode || "Not listed"}\nResponse deadline: ${deadline}\n\nWhy I think it fits: ${reasons}.\n\nI help vendors identify and qualify government opportunities before they spend time chasing the wrong solicitations. If this looks relevant, I’d like to schedule a short call to review the opportunity, timing, and whether it is worth pursuing.\n\nAre you available for a quick call this week?\n\nBest,\n[Your Name]`;

  return { subject, body };
}
