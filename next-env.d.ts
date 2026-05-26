import type { Opportunity, Vendor } from "./types";

export const sampleOpportunities: Opportunity[] = [
  {
    id: "MOCK-001",
    title: "Facilities Maintenance and Repair Services",
    solicitationNumber: "FA-MOCK-26-001",
    agency: "Department of Veterans Affairs",
    office: "Network Contracting Office",
    naicsCode: "561210",
    classificationCode: "Z1AA",
    setAside: "Service-Disabled Veteran-Owned Small Business Set-Aside",
    setAsideCode: "SDVOSBC",
    postedDate: "2026-05-20",
    responseDeadline: "2026-06-14",
    type: "Solicitation",
    uiLink: "https://sam.gov/"
  },
  {
    id: "MOCK-002",
    title: "Wildland Fire Support Equipment and Logistics",
    solicitationNumber: "FS-MOCK-26-014",
    agency: "Department of Agriculture",
    office: "Forest Service",
    naicsCode: "115310",
    classificationCode: "F003",
    setAside: "Total Small Business Set-Aside",
    setAsideCode: "SBA",
    postedDate: "2026-05-21",
    responseDeadline: "2026-06-05",
    type: "Sources Sought",
    uiLink: "https://sam.gov/"
  },
  {
    id: "MOCK-003",
    title: "IT Help Desk and Cybersecurity Support",
    solicitationNumber: "DHS-MOCK-26-088",
    agency: "Department of Homeland Security",
    office: "Office of Procurement Operations",
    naicsCode: "541519",
    classificationCode: "DA01",
    setAside: "Women-Owned Small Business Set-Aside",
    setAsideCode: "WOSB",
    postedDate: "2026-05-22",
    responseDeadline: "2026-06-20",
    type: "Combined Synopsis/Solicitation",
    uiLink: "https://sam.gov/"
  }
];

export const sampleVendors: Vendor[] = [
  {
    id: "vendor-1",
    name: "Sentinel Facility Services",
    naicsCodes: ["561210", "238220", "541330"],
    certifications: ["SDVOSB", "Small Business"],
    pastAgencies: ["Department of Veterans Affairs", "Department of Defense"],
    contactName: "Alex Morgan",
    email: "alex@example.com",
    notes: "Facility maintenance, repair, and base operations support."
  },
  {
    id: "vendor-2",
    name: "High Country Response Logistics",
    naicsCodes: ["115310", "562910", "541620"],
    certifications: ["Small Business", "HUBZone"],
    pastAgencies: ["Forest Service", "Bureau of Land Management"],
    contactName: "Jamie Taylor",
    email: "jamie@example.com",
    notes: "Wildland support, fuels mitigation, and emergency logistics."
  }
];
