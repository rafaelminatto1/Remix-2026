import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ExportColumn {
  header: string;
  dataKey: string;
}

export const exportToPDF = async (
  title: string,
  columns: ExportColumn[],
  data: any[],
  fileName: string = "export"
) => {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF();
  const _pageWidth = doc.internal.pageSize.getWidth();

  // Cabeçalho
  doc.setFontSize(18);
  doc.setTextColor(14, 165, 233); // Cor primária FisioFlow
  doc.text(title, 105, 15, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    `Gerado em: ${format(new Date(), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR })}`,
    105,
    22,
    { align: "center" }
  );

  doc.setDrawColor(226, 232, 240);
  doc.line(20, 28, 190, 28);

  // Tabela
  const headers = columns.map((col) => col.header);
  const rows = data.map((item) => columns.map((col) => item[col.dataKey]));

  autoTable(doc, {
    startY: 35,
    head: [headers],
    body: rows,
    headStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: "bold" },
    styles: { fontSize: 8, cellPadding: 3 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 35 },
  });

  doc.save(`${fileName}_${format(new Date(), "yyyyMMdd")}.pdf`);
};

export const exportToExcel = async (
  data: any[],
  sheetName: string = "Dados",
  fileName: string = "export"
) => {
  const XLSX = await import("xlsx");
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${fileName}_${format(new Date(), "yyyyMMdd")}.xlsx`);
};
