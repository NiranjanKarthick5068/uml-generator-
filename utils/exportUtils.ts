
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
// Fixed: UMLResponse was incorrectly used instead of UMLDiagram
import { UMLDiagram, ExportFormat } from '../types';

export const downloadFile = (content: string | Blob, fileName: string, mimeType: string) => {
  const blob = typeof content === 'string' ? new Blob([content], { type: mimeType }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const handleExport = async (
  format: ExportFormat,
  // Fixed: UMLResponse was incorrectly used instead of UMLDiagram
  diagram: UMLDiagram,
  element: HTMLElement
): Promise<void> => {
  const timestamp = new Date().getTime();
  const baseFileName = `${diagram.title.toLowerCase().replace(/\s+/g, '-')}-${timestamp}`;

  switch (format) {
    case 'SVG': {
      const svgData = await htmlToImage.toSvg(element, { backgroundColor: '#ffffff' });
      const response = await fetch(svgData);
      const blob = await response.blob();
      downloadFile(blob, `${baseFileName}.svg`, 'image/svg+xml');
      break;
    }
    case 'PNG_1X':
    case 'PNG_2X':
    case 'PNG_4X': {
      const pixelRatio = format === 'PNG_1X' ? 1 : format === 'PNG_2X' ? 2 : 4;
      const dataUrl = await htmlToImage.toPng(element, { 
        pixelRatio, 
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      downloadFile(blob, `${baseFileName}@${pixelRatio}x.png`, 'image/png');
      break;
    }
    case 'PDF': {
      const dataUrl = await htmlToImage.toCanvas(element, { backgroundColor: '#ffffff' });
      const imgData = dataUrl.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: element.offsetWidth > element.offsetHeight ? 'landscape' : 'portrait',
        unit: 'px',
        format: [element.offsetWidth, element.offsetHeight]
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, element.offsetWidth, element.offsetHeight);
      pdf.save(`${baseFileName}.pdf`);
      break;
    }
    case 'JSON': {
      const jsonData = JSON.stringify(diagram, null, 2);
      downloadFile(jsonData, `${baseFileName}.json`, 'application/json');
      break;
    }
    case 'MERMAID': {
      downloadFile(diagram.definition, `${baseFileName}.mmd`, 'text/plain');
      break;
    }
    default:
      throw new Error('Unsupported export format');
  }
};
