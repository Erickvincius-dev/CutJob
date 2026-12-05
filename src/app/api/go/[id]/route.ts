import { NextResponse } from "next/server";
import { getJobById, recordClick } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJobById(Number(id));

  if (!job || !job.active) {
    return NextResponse.redirect(new URL("/?semVaga=1", request.url), 302);
  }

  recordClick(job.id);
  return NextResponse.redirect(job.sourceUrl, 302);
}