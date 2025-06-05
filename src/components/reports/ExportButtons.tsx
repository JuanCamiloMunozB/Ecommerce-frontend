import React, { useState } from 'react';
import { Button, ButtonGroup, Dropdown, Alert } from 'react-bootstrap';
import { useExportReports } from '../../hooks/useExportReports';

interface ExportButtonsProps {
  data: unknown;
  elementId: string;
  filename: string;
  title: string;
  showCSV?: boolean;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({
  data,
  elementId,
  filename,
  title,
  showCSV = false
}) => {
  const { exportToPDF, exportToJSON, exportToCSV } = useExportReports();
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async (format: 'pdf' | 'json' | 'csv') => {
    setIsExporting(true);
    setExportError(null);

    try {
      switch (format) {
        case 'pdf':
          await exportToPDF(elementId, { filename, title });
          break;
        case 'json':
          exportToJSON(data, { filename, title });
          break;
        case 'csv':
          if (Array.isArray(data)) {
            exportToCSV(data as Record<string, unknown>[], { filename, title });
          } else {
            throw new Error('Los datos deben ser un array para exportar a CSV');
          }
          break;
        default:
          throw new Error('Formato no soportado');
      }
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Error desconocido');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      {exportError && (
        <Alert variant="danger" className="mb-3" dismissible onClose={() => setExportError(null)}>
          {exportError}
        </Alert>
      )}
      
      <Dropdown as={ButtonGroup}>
        <Button
          variant="outline-success"
          onClick={() => handleExport('pdf')}
          disabled={isExporting}
          style={{ borderColor: "#28a745", color: "#28a745" }}
        >
          <i className="bi bi-file-earmark-pdf me-2"></i>
          {isExporting ? 'Exportando...' : 'Exportar PDF'}
        </Button>

        <Dropdown.Toggle 
          split 
          variant="outline-success" 
          id="dropdown-split-basic" 
          disabled={isExporting}
          style={{ borderColor: "#28a745", color: "#28a745" }}
        />

        <Dropdown.Menu>
          <Dropdown.Item onClick={() => handleExport('json')}>
            <i className="bi bi-filetype-json me-2"></i>
            Exportar JSON
          </Dropdown.Item>
          {showCSV && (
            <Dropdown.Item onClick={() => handleExport('csv')}>
              <i className="bi bi-filetype-csv me-2"></i>
              Exportar CSV
            </Dropdown.Item>
          )}
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
};

export default ExportButtons;
