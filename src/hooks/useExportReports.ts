import { useCallback } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

interface ExportOptions {
  filename: string;
  title: string;
}

export const useExportReports = () => {
  const exportToPDF = useCallback(async (elementId: string, options: ExportOptions) => {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error('Elemento no encontrado');
      }

      // Configurar opciones para html2canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: element.scrollWidth,
        height: element.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Calcular dimensiones para ajustar al PDF
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;

      // Agregar título
      pdf.setFontSize(16);
      pdf.setTextColor(204, 68, 75);
      pdf.text(options.title, pdfWidth / 2, 20, { align: 'center' });

      // Agregar fecha
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, pdfWidth / 2, 25, { align: 'center' });

      // Agregar imagen del reporte
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);

      // Descargar PDF
      pdf.save(`${options.filename}.pdf`);
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      throw new Error('Error al generar el PDF');
    }
  }, []);

  const exportToJSON = useCallback((data: unknown, options: ExportOptions) => {
    try {
      const exportData = {
        title: options.title,
        generatedAt: new Date().toISOString(),
        data: data,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json;charset=utf-8',
      });

      saveAs(blob, `${options.filename}.json`);
    } catch (error) {
      console.error('Error al exportar JSON:', error);
      throw new Error('Error al generar el archivo JSON');
    }
  }, []);

  const exportToCSV = useCallback((data: Record<string, unknown>[], options: ExportOptions) => {
    try {
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('No hay datos para exportar');
      }

      // Obtener headers del primer objeto
      const headers = Object.keys(data[0]);
      
      // Crear contenido CSV
      const csvContent = [
        headers.join(','), // Headers
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Escapar valores que contengan comas o comillas
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return String(value || '');
          }).join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], {
        type: 'text/csv;charset=utf-8',
      });

      saveAs(blob, `${options.filename}.csv`);
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      throw new Error('Error al generar el archivo CSV');
    }
  }, []);

  return {
    exportToPDF,
    exportToJSON,
    exportToCSV,
  };
};
