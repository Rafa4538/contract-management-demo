import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import EmployeesList from "@/components/employees/EmployeesList";

export default async function EmployeesPage() {
  const session = await getSession();

  const where: any = { active: true };
  if (session?.role !== "admin" && session?.departmentId) {
    where.departmentId = session.departmentId;
  }

  const [employees, departments] = await Promise.all([
    prisma.employee.findMany({
      where,
      include: { department: true, contracts: { where: { status: "ACTIVE" }, take: 1 } },
      orderBy: { lastName: "asc" },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <EmployeesList
      initialEmployees={employees as any}
      departments={departments}
      isAdmin={session?.role === "admin"}
    />
  );
}
