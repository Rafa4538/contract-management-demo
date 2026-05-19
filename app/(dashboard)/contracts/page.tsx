import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import ContractsList from "@/components/contracts/ContractsList";

export default async function ContractsPage() {
  const session = await getSession();

  const where: any = {};
  if (session?.role !== "admin" && session?.departmentId) {
    where.employee = { departmentId: session.departmentId };
  }

  const [contracts, employees] = await Promise.all([
    prisma.contract.findMany({
      where,
      include: { employee: { include: { department: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.employee.findMany({
      where: { active: true },
      orderBy: { lastName: "asc" },
    }),
  ]);

  return (
    <ContractsList
      initialContracts={contracts as any}
      employees={employees as any}
      isAdmin={session?.role === "admin"}
    />
  );
}
