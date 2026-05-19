import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/middleware";

export async function GET(req: NextRequest) {
  try {
    const user = requireAuth(req);

    const [totalEmployees, activeContracts, temporalContracts, hourContracts, byDept] = await Promise.all([
      prisma.employee.count({ where: { active: true } }),
      prisma.contract.count({ where: { status: "ACTIVE" } }),
      prisma.contract.count({ where: { type: "TEMPORAL", status: "ACTIVE" } }),
      prisma.contract.count({ where: { type: "POR_HORA", status: "ACTIVE" } }),
      prisma.department.findMany({
        include: { _count: { select: { employees: { where: { active: true } } } } },
      }),
    ]);

    return NextResponse.json({
      totalEmployees,
      activeContracts,
      temporalContracts,
      hourContracts,
      byDepartment: byDept.map((d) => ({ name: d.name, count: d._count.employees })),
    });
  } catch (e: any) {
    if (e.message === "UNAUTHORIZED") return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
