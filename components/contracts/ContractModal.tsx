"use client";
import { useState } from "react";
import { X, AlertCircle } from "lucide-react";

type Employee = { id: number; firstName: string; lastName: string };
type Contract = {
  id?: number; type?: string; status?: string;
  startDate?: string; endDate?: string; hoursPerWeek?: number; observations?: string;
  employee?: Employee;
};

export default function ContractModal({
  contract, employees, onClose, onSaved,
}: {
  contract: Contract | null;
  employees: Employee[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!contract?.id;
  const [form, setForm] = useState({
    employeeId: String(contract?.employee?.id || employees[0]?.id || ""),
    type: contract?.type || "INDEFINIDO",
    startDate: contract?.startDate ? String(contract.startDate).substring(0, 10) : "",
    endDate: contract?.endDate ? String(contract.endDate).substring(0, 10) : "",
    hoursPerWeek: String(contract?.hoursPerWeek || ""),
    observations: contract?.observations || "",
    status: contract?.status || "ACTIVE",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = isEdit ? `/api/contracts/${contract!.id}` : "/api/contracts";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Error al guardar"); return; }
      onSaved();
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">{isEdit ? "Editar contrato" : "Nuevo contrato"}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />{error}
            </div>
          )}

          {!isEdit && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Empleado</label>
              <select name="employeeId" value={form.employeeId} onChange={handleChange} required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Tipo de contrato</label>
            <select name="type" value={form.type} onChange={handleChange} required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="INDEFINIDO">Indefinido</option>
              <option value="TEMPORAL">Temporal</option>
              <option value="POR_HORA">Por hora</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Fecha de inicio</label>
              <input name="startDate" type="date" value={form.startDate} onChange={handleChange} required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>

            {form.type === "TEMPORAL" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Fecha de fin</label>
                <input name="endDate" type="date" value={form.endDate} onChange={handleChange} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            )}

            {form.type === "POR_HORA" && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Horas por semana</label>
                <input name="hoursPerWeek" type="number" min={1} max={48} value={form.hoursPerWeek} onChange={handleChange} required
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            )}
          </div>

          {isEdit && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Estado</label>
              <select name="status" value={form.status} onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="ACTIVE">Activo</option>
                <option value="EXPIRED">Vencido</option>
                <option value="TERMINATED">Terminado</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Observaciones</label>
            <textarea name="observations" value={form.observations} onChange={handleChange} rows={3}
              placeholder="Notas adicionales del contrato demo..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 text-slate-700 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60">
              {loading ? "Guardando..." : isEdit ? "Actualizar" : "Crear contrato"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
