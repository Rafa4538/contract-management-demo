import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const emp = await prisma.employee.findUnique({
      where: { id: parseInt(id) },
      include: { department: true, contracts: { include: {}, orderBy: { createdAt: "desc" } } },
    });
    if (!emp) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    return NextResponse.json(emp);
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    requireAuth(req);
    const { id } = await params;
    const body = await req.json();

    const emp = await prisma.employee.update({
      where: { id: parseInt(id) },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || null,
        phone: body.phone || null,
        position: body.position,
        salary: parseFloat(body.salary),
        hireDate: new Date(body.hireDate),
        departmentId: parseInt(body.departmentId),
      },
      include: { department: true },
    });

    return NextResponse.json(emp);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    requireAuth(req);
    const { id } = await params;
    await prisma.employee.update({ where: { id: parseInt(id) }, data: { active: false } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
