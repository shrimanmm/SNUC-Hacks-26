import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { detectChanges } from "@/lib/diff";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function GET() {
  try {
    const changes = await prisma.change.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(changes);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch changes" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const { competitorId, oldSnapshotId, newSnapshotId } = body ?? {};

    if (
      !isNonEmptyString(competitorId) ||
      !isNonEmptyString(oldSnapshotId) ||
      !isNonEmptyString(newSnapshotId)
    ) {
      return NextResponse.json(
        { error: "competitorId, oldSnapshotId, and newSnapshotId are required" },
        { status: 400 }
      );
    }

    const [oldSnapshot, newSnapshot] = await Promise.all([
      prisma.snapshot.findUnique({ where: { id: oldSnapshotId.trim() } }),
      prisma.snapshot.findUnique({ where: { id: newSnapshotId.trim() } }),
    ]);

    if (!oldSnapshot || !newSnapshot) {
      return NextResponse.json(
        { error: "One or both snapshots were not found" },
        { status: 404 }
      );
    }

    if (
      oldSnapshot.competitorId !== competitorId.trim() ||
      newSnapshot.competitorId !== competitorId.trim()
    ) {
      return NextResponse.json(
        { error: "Snapshots do not belong to the provided competitorId" },
        { status: 400 }
      );
    }

    const detected = detectChanges(oldSnapshot.content, newSnapshot.content);

    const savedChanges = await Promise.all(
      detected.map((change) =>
        prisma.change.create({
          data: {
            competitorId: competitorId.trim(),
            oldSnapshotId: oldSnapshot.id,
            newSnapshotId: newSnapshot.id,
            changeType: change.changeType,
            oldValue: change.oldValue,
            newValue: change.newValue,
            importance: change.importance,
          },
        })
      )
    );

    return NextResponse.json(savedChanges, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to detect and save changes" },
      { status: 500 }
    );
  }
}
