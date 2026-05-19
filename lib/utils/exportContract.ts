// Generadores de exportación para el demo
// Variables de plantilla: {{nombre}}, {{puesto}}, {{departamento}}, {{tipoContrato}}, {{fechaInicio}}

import jsPDF from "jspdf";
import { Document, Packer, Paragraph, TextRun, AlignmentType } from "docx";
import { saveAs } from "file-saver";

const TYPE_LABELS: Record<string, string> = { INDEFINIDO: "Indefinido", TEMPORAL: "Temporal", POR_HORA: "Por hora" };

type Contract = {
  id: number; type: string; startDate: string; endDate?: string;
  hoursPerWeek?: number; observations?: string;
  employee: { firstName: string; lastName: string; position?: string; department: { name: string } };
};

function buildTemplateData(contract: Contract) {
  return {
    "{{nombre}}": `${contract.employee.firstName} ${contract.employee.lastName}`,
    "{{puesto}}": contract.employee.position || "—",
    "{{departamento}}": contract.employee.department.name,
    "{{tipoContrato}}": TYPE_LABELS[contract.type] || contract.type,
    "{{fechaInicio}}": String(contract.startDate).substring(0, 10),
    "{{fechaFin}}": contract.endDate ? String(contract.endDate).substring(0, 10) : "Indefinido",
    "{{horasSemana}}": contract.hoursPerWeek ? `${contract.hoursPerWeek} horas/semana` : "—",
    "{{observaciones}}": contract.observations || "Ninguna",
  };
}

function applyTemplate(text: string, data: Record<string, string>): string {
  return Object.entries(data).reduce((t, [k, v]) => t.replaceAll(k, v), text);
}

const TEMPLATE_LINES = [
  "CONTRATO INDIVIDUAL DE TRABAJO — DEMO",
  "",
  "DATOS DEL TRABAJADOR (FICTICIOS)",
  "Nombre: {{nombre}}",
  "Puesto: {{puesto}}",
  "Departamento: {{departamento}}",
  "",
  "CONDICIONES CONTRACTUALES",
  "Tipo de contrato: {{tipoContrato}}",
  "Fecha de inicio: {{fechaInicio}}",
  "Fecha de fin: {{fechaFin}}",
  "Horas semanales: {{horasSemana}}",
  "",
  "OBSERVACIONES",
  "{{observaciones}}",
  "",
  "AVISO IMPORTANTE",
  "Este documento fue generado automáticamente por el Contract Management System Demo.",
  "Todos los datos son ficticios y fueron creados únicamente con fines demostrativos.",
  "No representa un contrato laboral real.",
  "",
  "_________________________         _________________________",
  "REPRESENTANTE DEMO                EL TRABAJADOR (DEMO)",
  "Organización Ficticia S.A. de C.V.",
];

// PDF generator
export function generateContractPDF(contract: Contract): void {
  const doc = new jsPDF();
  const data = buildTemplateData(contract);
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  doc.setFont("helvetica", "normal");

  TEMPLATE_LINES.forEach((line) => {
    const text = applyTemplate(line, data);
    if (y > doc.internal.pageSize.getHeight() - 30) { doc.addPage(); y = 20; }

    if (line.startsWith("CONTRATO")) {
      doc.setFontSize(12); doc.setFont("helvetica", "bold");
      doc.text(text, pageWidth / 2, y, { align: "center" });
      doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    } else if (line.match(/^[A-ZÁÉÍÓÚ]{4,}/) && !line.includes(":") && !line.startsWith("_")) {
      doc.setFontSize(9); doc.setFont("helvetica", "bold");
      doc.text(text, margin, y);
      doc.setFont("helvetica", "normal");
    } else {
      doc.setFontSize(9);
      doc.text(text, margin, y);
    }
    y += line === "" ? 4 : 7;
  });

  doc.save(`contrato-demo-${contract.id}.pdf`);
}

// Word generator
export async function generateContractWord(contract: Contract): Promise<void> {
  const data = buildTemplateData(contract);

  const children = TEMPLATE_LINES.map((line) => {
    const text = applyTemplate(line, data);
    const isTitle = line.startsWith("CONTRATO");
    const isSection = line.match(/^[A-ZÁÉÍÓÚ]{4,}/) && !line.includes(":") && !line.startsWith("_");

    return new Paragraph({
      alignment: isTitle ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: line === "" ? 200 : 120 },
      children: [
        new TextRun({
          text,
          bold: isTitle || !!isSection,
          size: isTitle ? 24 : 18,
          font: "Arial",
        }),
      ],
    });
  });

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `contrato-demo-${contract.id}.docx`);
}
