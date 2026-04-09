import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const generatePDF = async (elementId) => {
  const input = document.getElementById(elementId);

  const canvas = await html2canvas(input, {
  useCORS: true,
  scale: 2
});
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF();
  pdf.addImage(imgData, "PNG", 10, 10, 180, 0);

  pdf.save("report.pdf");
};