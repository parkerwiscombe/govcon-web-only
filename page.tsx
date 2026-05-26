import { NextRequest, NextResponse } from "next/server";
import { fetchOpportunitiesFromSam } from "../../../lib/sam";

export const dynamic = "force-dynamic";

function value(params: URLSearchParams, key: string) {
  const found = params.get(key);
  return found && found.trim().length > 0 ? found.trim() : undefined;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  try {
    const result = await fetchOpportunitiesFromSam({
      limit: value(searchParams, "limit"),
      offset: value(searchParams, "offset"),
      postedFrom: value(searchParams, "postedFrom"),
      postedTo: value(searchParams, "postedTo"),
      naics: value(searchParams, "naics"),
      setAside: value(searchParams, "setAside"),
      agency: value(searchParams, "agency"),
      keyword: value(searchParams, "keyword"),
      ptype: value(searchParams, "ptype")
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "SAM.gov request failed", detail: error instanceof Error ? error.message : "Unknown error" },
      { status: 502 }
    );
  }
}
