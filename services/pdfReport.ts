import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ClinicInfo {
  name: string;
  cnpj?: string;
  address?: string;
  phone?: string;
  logoUrl?: string;
}

interface PatientInfo {
  name: string;
  cpf?: string;
  birthDate?: string;
}

interface SoapEvolution {
  date: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  eva: number;
}

export const generatePatientReport = (
  clinic: ClinicInfo,
  patient: PatientInfo,
  evolutions: SoapEvolution[]
) => {
  const doc = new jsPDF();
  const _pageWidth = doc.internal.pageSize.getWidth();

  // 1. Cabeçalho (Logo + Dados da Clínica)
  doc.setFontSize(20);
  doc.setTextColor(14, 165, 233); // Cor primária do FisioFlow
  doc.text(clinic.name, 105, 20, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(100);
  const clinicDetails = [
    clinic.cnpj && `CNPJ: ${clinic.cnpj}`,
    clinic.address,
    clinic.phone && `Tel: ${clinic.phone}`,
  ]
    .filter(Boolean)
    .join(" | ");
  doc.text(clinicDetails, 105, 28, { align: "center" });

  doc.setDrawColor(226, 232, 240);
  doc.line(20, 35, 190, 35);

  // 2. Dados do Paciente
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text("Relatório de Evolução Fisioterapêutica", 20, 45);

  doc.setFontSize(11);
  doc.text(`Paciente: ${patient.name}`, 20, 55);
  if (patient.cpf) doc.text(`CPF: ${patient.cpf}`, 20, 62);
  if (patient.birthDate)
    doc.text(`Nascimento: ${format(new Date(patient.birthDate), "dd/MM/yyyy")}`, 20, 69);

  doc.text(
    `Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}`,
    190,
    55,
    { align: "right" }
  );

  // 3. Tabela SOAP
  const tableData = evolutions.map((ev) => [
    ev.date,
    `S: ${ev.subjective}\nO: ${ev.objective}\nA: ${ev.assessment}\nP: ${ev.plan}`,
    ev.eva,
  ]);

  autoTable(doc, {
    startY: 80,
    head: [["Data", "Evolução (SOAP)", "EVA"]],
    body: tableData,
    headStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 15, halign: "center" },
    },
    styles: { fontSize: 9, cellPadding: 5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  // 4. Rodapé / Assinatura
  const finalY = (doc as any).lastAutoTable.finalY + 30;

  if (finalY < 250) {
    doc.line(60, finalY, 150, finalY);
    doc.setFontSize(10);
    doc.text("Assinatura do Profissional Responsável", 105, finalY + 7, { align: "center" });
  }

  // 5. Download
  const fileName = `Relatorio_${patient.name.replace(/\s+/g, "_")}_${format(new Date(), "yyyyMMdd")}.pdf`;
  doc.save(fileName);
};
