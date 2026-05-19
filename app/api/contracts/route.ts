import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const status = searchParams.get("status");

    const where: any = {};
    if (type) where.type = type;
    if (status) where.status = status;

    // Psicólogos solo ven empleados de su departamento
    if (user.role !== "admin" && user.departmentId) {
      where.employee = { departmentId: user.departmentId };
    }

    const contracts = await prisma.contract.findMany({
      where,
      include: { employee: { include: { department: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(contracts);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    requireAuth(req);
    const body = await req.json();

    const contract = await prisma.contract.create({
      data: {
        employeeId: parseInt(body.employeeId),
        type: body.type,
        startDate: new Date(body.startDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        hoursPerWeek: body.hoursPerWeek ? parseInt(body.hoursPerWeek) : null,
        observations: body.observations || null,
        status: "ACTIVE",
      },
      include: { employee: { include: { department: true } } },
    });

    return NextResponse.json(contract, { status: 201 });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
