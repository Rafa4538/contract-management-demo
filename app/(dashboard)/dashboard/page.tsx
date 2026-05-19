import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { Users, FileText, Clock, TrendingUp } from "lucide-react";

async function getStats() {
  const [totalEmployees, activeContracts, temporalContracts, hourContracts, byDept] = await Promise.all([
    prisma.employee.count({ where: { active: true } }),
    prisma.contract.count({ where: { status: "ACTIVE" } }),
    prisma.contract.count({ where: { type: "TEMPORAL", status: "ACTIVE" } }),
    prisma.contract.count({ where: { type: "POR_HORA", status: "ACTIVE" } }),
    prisma.department.findMany({
      include: { _count: { select: { employees: { where: { active: true } } } } },
      orderBy: { name: "asc" },
    }),
  ]);
  return { totalEmployees, activeContracts, temporalContracts, hourContracts, byDept };
}

export default async function DashboardPage() {
  const session = await getSession();
  const stats = await getStats();

  const cards = [
    { label: "Total empleados", value: stats.totalEmployees, icon: Users, color: "bg-blue-500", light: "bg-blue-50 text-blue-700" },
    { label: "Contratos activos", value: stats.activeContracts, icon: FileText, color: "bg-emerald-500", light: "bg-emerald-50 text-emerald-700" },
    { label: "Contratos temporales", value: stats.temporalContracts, icon: Clock, color: "bg-amber-500", light: "bg-amber-50 text-amber-700" },
    { label: "Contratos por hora", value: stats.hourContracts, icon: TrendingUp, color: "bg-purple-500", light: "bg-purple-50 text-purple-700" },
  ];

  const maxCount = Math.max(...stats.byDept.map((d) => d._count.employees), 1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Bienvenido — <span className="font-medium">{session?.role === "admin" ? "Administrador" : "Vista de área"}</span>
          &nbsp;·&nbsp;
          <span className="text-amber-600 text-xs font-medium bg-amber-50 px-2 py-0.5 rounded-full">Datos ficticios — solo demo</span>
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map(({ label, value, icon: Icon, color, light }) => (
          <div key={label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-4">
            <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Distribution chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-5">Empleados por departamento</h2>
          <div className="space-y-4">
            {stats.byDept.map((d) => (
              <div key={d.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700 font-medium">{d.name}</span>
                  <span className="text-slate-500">{d._count.employees}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${(d._count.employees / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-5">Distribución de contratos</h2>
          <div className="space-y-4">
            {[
              { label: "Indefinido", value: stats.activeContracts - stats.temporalContracts - stats.hourContracts, color: "bg-emerald-500" },
              { label: "Temporal", value: stats.temporalContracts, color: "bg-amber-500" },
              { label: "Por hora", value: stats.hourContracts, color: "bg-purple-500" },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700 font-medium">{label}</span>
                  <span className="text-slate-500">{value}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`${color} h-2 rounded-full transition-all`}
                    style={{ width: `${stats.activeContracts > 0 ? (value / stats.activeContracts) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demo notice */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
        <strong>⚠️ Sistema Demo:</strong> Todos los datos mostrados son ficticios y fueron generados exclusivamente para demostración de portafolio. No se utiliza ni expone información real.
      </div>
    </div>
  );
}
