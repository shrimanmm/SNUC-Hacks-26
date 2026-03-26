import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMockInsight } from "@/lib/ai";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function GET() {
  try {
    const insights = await prisma.insight.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(insights);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch insights" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const { changeId } = body ?? {};

    if (!isNonEmptyString(changeId)) {
      return NextResponse.json({ error: "changeId is required" }, { status: 400 });
    }

    const change = await prisma.change.findUnique({
      where: { id: changeId.trim() },
    });

    if (!change) {
      return NextResponse.json({ error: "Change not found" }, { status: 404 });
    }

    const mockInsight = generateMockInsight(
      change.changeType,
      change.oldValue,
      change.newValue
    );

    const insight = await prisma.insight.create({
      data: {
        competitorId: change.competitorId,
        changeId: change.id,
        summary: mockInsight.summary,
        reasoning: mockInsight.reasoning,
        recommendation: mockInsight.recommendation,
      },
    });

    return NextResponse.json(insight, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate and save insight" },
      { status: 500 }
    );
  }
}
