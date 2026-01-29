
export enum DiagramType {
  USE_CASE = 'USE_CASE',
  SEQUENCE = 'SEQUENCE',
  CLASS = 'CLASS'
}

export type ExportFormat = 'SVG' | 'PNG_1X' | 'PNG_2X' | 'PNG_4X' | 'PDF' | 'JSON' | 'MERMAID';

export interface UMLDiagram {
  definition: string;
  title: string;
  type: DiagramType;
}

export interface DetectedEntity {
  name: string;
  type: string;
  relevance: number;
}

export interface DiagramSuite {
  useCase: UMLDiagram;
  sequence: UMLDiagram;
  class: UMLDiagram;
  entities: DetectedEntity[];
  confidence: number;
  umlVersion: string;
}

export interface AppState {
  requirements: string;
  isGenerating: boolean;
  isOptimizing: boolean;
  error: string | null;
  diagrams: DiagramSuite | null;
  activeTab: DiagramType;
  isExporting: boolean;
}

export interface Notification {
  type: 'success' | 'error' | 'info';
  message: string;
}
