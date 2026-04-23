import { NextResponse } from "next/server";
import { evaluateRisk } from "@/app/lib/riskEngine";

export async function POST(req: Request) {
  const body = await req.json();

  const result = evaluateRisk(body);

  return NextResponse.json({
    ...result,
    timestamp: new Date().toISOString(),
  });
}