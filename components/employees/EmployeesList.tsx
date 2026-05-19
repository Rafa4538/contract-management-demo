"use client";
import { useState } from "react";
import { Plus, Search, Pencil, Trash2, User, Building2 } from "lucide-react";
import EmployeeModal from "./EmployeeModal";

type Department = { id: number; name: string };
type Employee = {
  id: number; firstName: string; lastName: string; curp: string; rfc: string;
  email?: string; phone?: string; position: string; salary: number;
  hireDate: string; department: Department; active: boolean;
  contracts: Array<{ type: string }>;
};

const TYPE_LABELS: Record<string, string> = {
  INDEFINIDO: "Indefinido", TEMPORAL: "Temporal", POR_HORA: "Por hora",
};
const TYPE_COLORS: Record<string, string> = {
  INDEFINIDO: "bg-emerald-100 text-emerald-700",
  TEMPORAL: "bg-amber-100 text-amber-700",
  POR_HORA: "bg-purple-100 text-purple-700",
};

export default function EmployeesList({
  initialEmployees, departments, isAdmin,
}: {
  initialEmployees: Employee[]; departments: Department[]; isAdmin: boolean;
}) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const filtered = employees.filter((e) => {
    const s = search.toLowerCase();
    const matchSearch = !s || `${e.firstName} ${e.lastName} ${e.rfc} ${e.curp}`.toLowerCase().includes(s);
    const matchDept = !deptFilter || String(e.department.id) === deptFilter;
    return matchSearch && matchDept;
  });

  const refresh = async () => {
    const res = await fetch("/api/employees");
    if (res.ok) setEmployees(await res.json());
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar este empleado?")) return;
    await fetch(`/api/employees/${id}`, { method: "DELETE" });
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Empleados</h1>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} registros</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setEditing(null); setShowModal(true); }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuevo empleado
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, RFC, CURP..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        {isAdmin && (
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos los departamentos</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Empleado</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Departamento</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Puesto</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Salario</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Contrato</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No se encontraron empleados
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-xs shrink-0">
                          {emp.firstName[0]}{emp.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{emp.firstName} {emp.lastName}</p>
                          <p className="text-xs text-slate-400">{emp.rfc}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {emp.department.name}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{emp.position}</td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      ${Number(emp.salary).toLocaleString("es-MX")}
                    </td>
                    <td className="px-5 py-3.5">
                      {emp.contracts[0] ? (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[emp.contracts[0].type]}`}>
                          {TYPE_LABELS[emp.contracts[0].type]}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">Sin contrato</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditing(emp); setShowModal(true); }}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(emp.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <EmployeeModal
          employee={editing}
          departments={departments}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); refresh(); }}
        />
      )}
    </div>
  );
}
