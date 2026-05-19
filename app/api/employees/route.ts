import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req);
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const deptId = searchParams.get("departmentId");

    const where: any = { active: true };
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { rfc: { contains: search } },
        { curp: { contains: search } },
      ];
    }
    // Psicólogos solo ven su departamento
    if (user.role !== "admin" && user.departmentId) {
      where.departmentId = user.departmentId;
    } else if (deptId) {
      where.departmentId = parseInt(deptId);
    }

    const employees = await prisma.employee.findMany({
      where,
      include: { department: true, contracts: { where: { status: "ACTIVE" }, take: 1 } },
      orderBy: { lastName: "asc" },
    });

    return NextResponse.json(employees);
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req);
    const body = await req.json();

    const emp = await prisma.employee.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        curp: body.curp,
        rfc: body.rfc,
        email: body.email || null,
        phone: body.phone || null,
        position: body.position,
        salary: parseFloat(body.salary),
        hireDate: new Date(body.hireDate),
        departmentId: parseInt(body.departmentId),
      },
      include: { department: true },
    });

    return NextResponse.json(emp, { status: 201 });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    if ((e as any).code === "P2002") return NextResponse.json({ error: "CURP o RFC ya registrado" }, { status: 409 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
