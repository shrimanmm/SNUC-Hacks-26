import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export async function GET() {
  try {
    const snapshots = await prisma.snapshot.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(snapshots);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch snapshots" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const { competitorId, pageType, url, content } = body ?? {};

    if (
      !isNonEmptyString(competitorId) ||
      !isNonEmptyString(pageType) ||
      !isNonEmptyString(url) ||
      !isNonEmptyString(content)
    ) {
      return NextResponse.json(
        { error: "competitorId, pageType, url, and content are required" },
        { status: 400 }
      );
    }

    try {
      // eslint-disable-next-line no-new
      new URL(url);
    } catch {
      return NextResponse.json({ error: "url must be a valid URL" }, { status: 400 });
    }

    const snapshot = await prisma.snapshot.create({
      data: {
        competitorId: competitorId.trim(),
        pageType: pageType.trim(),
        url: url.trim(),
        content: content.trim(),
      },
    });

    return NextResponse.json(snapshot, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create snapshot" },
      { status: 500 }
    );
  }
}
