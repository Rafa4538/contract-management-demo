import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const contract = await prisma.contract.findUnique({
      where: { id: parseInt(id) },
      include: { employee: { include: { department: true } } },
    });
    if (!contract) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    return NextResponse.json(contract);
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    requireAuth(req);
    const { id } = await params;
    const body = await req.json();

    const contract = await prisma.contract.update({
      where: { id: parseInt(id) },
      data: {
        type: body.type,
        startDate: new Date(body.startDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        hoursPerWeek: body.hoursPerWeek ? parseInt(body.hoursPerWeek) : null,
        observations: body.observations || null,
        status: body.status,
      },
      include: { employee: { include: { department: true } } },
    });

    return NextResponse.json(contract);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    requireAuth(req);
    const { id } = await params;
    await prisma.contract.update({ where: { id: parseInt(id) }, data: { status: "TERMINATED" } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
