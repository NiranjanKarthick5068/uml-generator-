
import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { UMLDiagram } from '../types';

interface DiagramCanvasProps {
  diagram: UMLDiagram | null;
  isLoading: boolean;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    primaryColor: '#1e293b',
    primaryTextColor: '#f1f5f9',
    primaryBorderColor: '#3b82f6',
    lineColor: '#64748b',
    secondaryColor: '#0f172a',
    tertiaryColor: '#1e293b',
    actorBkg: '#0f172a',
    actorBorder: '#3b82f6',
    actorTextColor: '#f1f5f9',
    actorLineColor: '#3b82f6',
    signalColor: '#60a5fa',
    signalTextColor: '#f1f5f9',
    labelBoxBkgColor: '#0f172a',
    labelBoxBorderColor: '#3b82f6',
    labelTextColor: '#f1f5f9',
    loopTextColor: '#f1f5f9',
    noteBkgColor: '#1e293b',
    noteBorderColor: '#eab308',
    classText: '#f1f5f9',
    fontSize: '14px'
  }
});

const DiagramCanvas: React.FC<DiagramCanvasProps> = ({ diagram, isLoading }) => {
  const mermaidRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (diagram && mermaidRef.current) {
      const renderDiagram = async () => {
        try {
          mermaidRef.current!.innerHTML = '';
          const id = `mermaid-svg-${diagram.type}-${Date.now()}`;
          const { svg } = await mermaid.render(id, diagram.definition);
          if (mermaidRef.current) {
            mermaidRef.current.innerHTML = svg;
          }
        } catch (err: any) {
          console.error("Mermaid render error:", err);
          if (mermaidRef.current) {
            mermaidRef.current.innerHTML = `
              <div class="p-8 glass rounded-3xl text-rose-400 max-w-md text-center">
                <i class="fa-solid fa-triangle-exclamation text-4xl mb-4 opacity-50"></i>
                <p class="font-bold mb-2">Architectural Render Failure</p>
                <p class="text-[10px] font-mono opacity-60 uppercase tracking-widest">${err.message}</p>
              </div>`;
          }
        }
      };
      renderDiagram();
    }
  }, [diagram]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-transparent">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-white/5 rounded-full"></div>
          <div className="absolute top-0 left-0 w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <i className="fa-solid fa-microchip text-blue-500/50 animate-pulse text-2xl"></i>
          </div>
        </div>
        <p className="mt-8 text-blue-400 font-black uppercase tracking-[0.3em] text-[10px] animate-pulse">Neural Synthesis Engaged</p>
      </div>
    );
  }

  if (!diagram) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
        <div className="w-32 h-32 mb-8 rounded-full glass flex items-center justify-center shadow-2xl">
          <i className="fa-solid fa-wand-magic-sparkles text-5xl text-blue-500/30"></i>
        </div>
        <h3 className="text-2xl font-black text-slate-300 mb-2 uppercase tracking-tighter">Awaiting Logic</h3>
        <p className="max-w-xs text-sm font-medium opacity-40">Describe your system on the left to initialize the architectural modeling engine.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <TransformWrapper initialScale={1} minScale={0.05} maxScale={4} centerOnInit key={diagram.type}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute top-8 left-8 z-10 pointer-events-none space-y-2">
              <div className="glass px-6 py-3 rounded-2xl shadow-2xl inline-flex flex-col">
                <h2 className="text-sm font-black text-white uppercase tracking-wider">{diagram.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                   <div className="w-2 h-2 rounded-full bg-blue-500 glow-active"></div>
                   <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{diagram.type} MODEL</span>
                </div>
              </div>
            </div>

            <div className="absolute bottom-10 right-10 z-20 flex flex-col gap-3 glass p-2 rounded-3xl shadow-2xl">
              <button onClick={() => zoomIn()} className="w-12 h-12 hover:bg-white/10 rounded-2xl transition-all text-white flex items-center justify-center border border-white/5"><i className="fa-solid fa-plus text-lg"></i></button>
              <button onClick={() => zoomOut()} className="w-12 h-12 hover:bg-white/10 rounded-2xl transition-all text-white flex items-center justify-center border border-white/5"><i className="fa-solid fa-minus text-lg"></i></button>
              <div className="h-[1px] bg-white/5 mx-3"></div>
              <button onClick={() => resetTransform()} className="w-12 h-12 hover:bg-white/10 rounded-2xl transition-all text-white flex items-center justify-center border border-white/5"><i className="fa-solid fa-compress text-lg"></i></button>
            </div>

            <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full flex items-center justify-center cursor-grab active:cursor-grabbing">
              <div id="diagram-export-root" ref={mermaidRef} className="mermaid transition-all duration-700" />
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default DiagramCanvas;
