import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma =
  globalThis.prismaCompetitors ?? new PrismaClient({ log: ["error"] });

if (process.env.NODE_ENV !== "production") globalThis.prismaCompetitors = prisma;

declare global {
  // eslint-disable-next-line no-var
  var prismaCompetitors: PrismaClient | undefined;
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export async function GET() {
  try {
    const competitors = await prisma.competitor.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(competitors);
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to fetch competitors." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const { id, name, website, niche } = body ?? {};

    if (!isNonEmptyString(name) || !isNonEmptyString(website)) {
      return NextResponse.json(
        { error: "`name` and `website` are required." },
        { status: 400 }
      );
    }

    try {
      // Basic sanity check; Prisma will store as-is.
      // eslint-disable-next-line no-new
      new URL(website);
    } catch {
      return NextResponse.json(
        { error: "`website` must be a valid URL." },
        { status: 400 }
      );
    }

    const created = await prisma.competitor.create({
      data: {
        id: isNonEmptyString(id) ? id : crypto.randomUUID(),
        name: name.trim(),
        website: website.trim(),
        niche: typeof niche === "string" && niche.trim() ? niche.trim() : null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: "Failed to create competitor." },
      { status: 500 }
    );
  }
}
