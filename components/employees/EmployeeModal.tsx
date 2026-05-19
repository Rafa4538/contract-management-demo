"use client";
import { useState } from "react";
import { X, AlertCircle } from "lucide-react";

type Department = { id: number; name: string };
type Employee = {
  id?: number; firstName?: string; lastName?: string; curp?: string; rfc?: string;
  email?: string; phone?: string; position?: string; salary?: number;
  hireDate?: string; department?: Department;
};

export default function EmployeeModal({
  employee, departments, onClose, onSaved,
}: {
  employee: Employee | null;
  departments: Department[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!employee?.id;
  const [form, setForm] = useState({
    firstName: employee?.firstName || "",
    lastName: employee?.lastName || "",
    curp: employee?.curp || "",
    rfc: employee?.rfc || "",
    email: employee?.email || "",
    phone: employee?.phone || "",
    position: employee?.position || "",
    salary: String(employee?.salary || ""),
    hireDate: employee?.hireDate ? String(employee.hireDate).substring(0, 10) : "",
    departmentId: String(employee?.department?.id || departments[0]?.id || ""),
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = isEdit ? `/api/employees/${employee!.id}` : "/api/employees";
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

  const fields = [
    { name: "firstName", label: "Nombre(s)", type: "text", required: true },
    { name: "lastName", label: "Apellidos", type: "text", required: true },
    { name: "curp", label: "CURP (ficticio)", type: "text", required: true },
    { name: "rfc", label: "RFC (ficticio)", type: "text", required: true },
    { name: "position", label: "Puesto", type: "text", required: true },
    { name: "salary", label: "Salario mensual", type: "number", required: true },
    { name: "hireDate", label: "Fecha de ingreso", type: "date", required: true },
    { name: "email", label: "Correo (opcional)", type: "email", required: false },
    { name: "phone", label: "Teléfono (opcional)", type: "text", required: false },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">{isEdit ? "Editar empleado" : "Nuevo empleado"}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {fields.map(({ name, label, type, required }) => (
              <div key={name} className={name === "lastName" || name === "position" ? "col-span-2" : ""}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                <input
                  name={name}
                  type={type}
                  value={(form as any)[name]}
                  onChange={handleChange}
                  required={required}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}

            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Departamento</label>
              <select
                name="departmentId"
                value={form.departmentId}
                onChange={handleChange}
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 text-slate-700 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60">
              {loading ? "Guardando..." : isEdit ? "Actualizar" : "Crear empleado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
