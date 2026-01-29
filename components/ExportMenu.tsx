
import React, { useState, useRef, useEffect } from 'react';
import { ExportFormat } from '../types';

interface ExportMenuProps {
  onExport: (format: ExportFormat) => void;
  disabled?: boolean;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ onExport, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formats: { id: ExportFormat; label: string; icon: string; group?: string }[] = [
    { id: 'SVG', label: 'Vector Graphic (SVG)', icon: 'fa-bezier-curve', group: 'Images' },
    { id: 'PNG_1X', label: 'PNG Image (1x)', icon: 'fa-image', group: 'Images' },
    { id: 'PNG_2X', label: 'PNG Image (2x)', icon: 'fa-image', group: 'Images' },
    { id: 'PNG_4X', label: 'PNG Image (4x)', icon: 'fa-image', group: 'Images' },
    { id: 'PDF', label: 'Document (PDF)', icon: 'fa-file-pdf', group: 'Documents' },
    { id: 'JSON', label: 'System Logic (JSON)', icon: 'fa-code', group: 'Data' },
    { id: 'MERMAID', label: 'Mermaid Source (.mmd)', icon: 'fa-file-code', group: 'Data' },
  ];

  const groupedFormats = formats.reduce((acc, curr) => {
    const group = curr.group || 'Other';
    if (!acc[group]) acc[group] = [];
    acc[group].push(curr);
    return acc;
  }, {} as Record<string, typeof formats>);

  return (
    <div className="relative" ref={menuRef}>
      <button
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-slate-200"
      >
        <i className="fa-solid fa-file-export"></i>
        Export
        <i className={`fa-solid fa-chevron-down text-[10px] transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 py-2 animate-in fade-in zoom-in duration-100 origin-top-right">
          {Object.entries(groupedFormats).map(([group, items], idx) => (
            <React.Fragment key={group}>
              {idx > 0 && <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>}
              <div className="px-4 py-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{group}</span>
              </div>
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onExport(item.id);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-3"
                >
                  <i className={`fa-solid ${item.icon} w-4 text-center opacity-70`}></i>
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExportMenu;
