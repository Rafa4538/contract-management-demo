import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default async function ExportsPage() {
  await getSession();

  const history = await prisma.exportHistory.findMany({
    include: { contract: { include: { employee: true } }, user: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Historial de exportaciones</h1>
        <p className="text-slate-500 text-sm mt-0.5">Últimas {history.length} exportaciones registradas</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {history.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Download className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p>Aún no hay exportaciones registradas</p>
            <p className="text-xs mt-1">Genera un PDF o Word desde la sección Contratos</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Empleado</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Contrato #</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Formato</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Generado por</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {history.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {h.contract.employee.firstName} {h.contract.employee.lastName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">#{h.contractId}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${h.format === "PDF" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
                        {h.format}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{h.user.name}</td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {format(new Date(h.createdAt), "dd MMM yyyy HH:mm", { locale: es })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
