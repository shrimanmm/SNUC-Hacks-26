import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const competitors = await prisma.competitor.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(competitors);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, website, niche } = body;

    if (!name || !website) {
      return NextResponse.json(
        { error: "name and website are required" },
        { status: 400 }
      );
    }

    const competitor = await prisma.competitor.create({
      data: {
        name: String(name),
        website: String(website),
        niche: niche ? String(niche) : null,
      },
    });

    return NextResponse.json(competitor, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "POST failed", details: String(error) },
      { status: 500 }
    );
  }
}