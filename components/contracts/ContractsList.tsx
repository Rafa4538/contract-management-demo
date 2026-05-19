"use client";
import { useState } from "react";
import { Plus, FileText, Download, Pencil, XCircle } from "lucide-react";
import ContractModal from "./ContractModal";
import { generateContractPDF, generateContractWord } from "@/lib/utils/exportContract";

const TYPE_LABELS: Record<string, string> = { INDEFINIDO: "Indefinido", TEMPORAL: "Temporal", POR_HORA: "Por hora" };
const TYPE_COLORS: Record<string, string> = {
  INDEFINIDO: "bg-emerald-100 text-emerald-700",
  TEMPORAL: "bg-amber-100 text-amber-700",
  POR_HORA: "bg-purple-100 text-purple-700",
};
const STATUS_LABELS: Record<string, string> = { ACTIVE: "Activo", EXPIRED: "Vencido", TERMINATED: "Terminado" };
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  EXPIRED: "bg-gray-100 text-gray-600",
  TERMINATED: "bg-red-100 text-red-600",
};

type Employee = { id: number; firstName: string; lastName: string; department: { name: string } };
type Contract = {
  id: number; type: string; status: string;
  startDate: string; endDate?: string; hoursPerWeek?: number; observations?: string;
  employee: Employee & { department: { id: number; name: string } };
};

export default function ContractsList({
  initialContracts, employees, isAdmin,
}: {
  initialContracts: Contract[]; employees: Employee[]; isAdmin: boolean;
}) {
  const [contracts, setContracts] = useState<Contract[]>(initialContracts);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Contract | null>(null);

  const filtered = contracts.filter((c) => {
    const matchType = !typeFilter || c.type === typeFilter;
    const matchStatus = !statusFilter || c.status === statusFilter;
    return matchType && matchStatus;
  });

  const refresh = async () => {
    const res = await fetch("/api/contracts");
    if (res.ok) setContracts(await res.json());
  };

  const handleTerminate = async (id: number) => {
    if (!confirm("¿Terminar este contrato?")) return;
    await fetch(`/api/contracts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "TERMINATED" }),
    });
    refresh();
  };

  const handleExport = async (contract: Contract, format: "PDF" | "WORD") => {
    if (format === "PDF") generateContractPDF(contract);
    else generateContractWord(contract);
    // Registrar en historial
    await fetch("/api/exports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contractId: contract.id, format }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contratos</h1>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} registros</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> Nuevo contrato
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los tipos</option>
          <option value="INDEFINIDO">Indefinido</option>
          <option value="TEMPORAL">Temporal</option>
          <option value="POR_HORA">Por hora</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los estados</option>
          <option value="ACTIVE">Activos</option>
          <option value="EXPIRED">Vencidos</option>
          <option value="TERMINATED">Terminados</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Empleado</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Departamento</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Tipo</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Inicio</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Fin / Horas</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Estado</th>
                <th className="text-left px-5 py-3.5 font-semibold text-slate-600">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No se encontraron contratos
                  </td>
                </tr>
              ) : (
                filtered.map((ct) => (
                  <tr key={ct.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {ct.employee.firstName} {ct.employee.lastName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{ct.employee.department.name}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[ct.type]}`}>
                        {TYPE_LABELS[ct.type]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{String(ct.startDate).substring(0, 10)}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {ct.type === "POR_HORA" ? `${ct.hoursPerWeek}h/sem` : ct.endDate ? String(ct.endDate).substring(0, 10) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[ct.status]}`}>
                        {STATUS_LABELS[ct.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditing(ct); setShowModal(true); }}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Editar"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleExport(ct, "PDF")}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Exportar PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleExport(ct, "WORD")}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-700 transition-colors"
                          title="Exportar Word"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        {ct.status === "ACTIVE" && (
                          <button
                            onClick={() => handleTerminate(ct.id)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                            title="Terminar contrato"
                          >
                            <XCircle className="w-3.5 h-3.5" />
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
        <ContractModal
          contract={editing}
          employees={employees}
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); refresh(); }}
        />
      )}
    </div>
  );
}
