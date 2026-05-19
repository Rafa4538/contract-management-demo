import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

// Registra el historial de exportación en BD
export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req);
    const { contractId, format } = await req.json();

    const record = await prisma.exportHistory.create({
      data: {
        contractId: parseInt(contractId),
        userId: user.userId,
        format: format === "PDF" ? "PDF" : "WORD",
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    requireAuth(req);
    const history = await prisma.exportHistory.findMany({
      include: { contract: { include: { employee: true } }, user: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json(history);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
