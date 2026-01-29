
import React, { useState, useEffect, useMemo } from 'react';
import { DiagramType, AppState, ExportFormat, Notification, UMLDiagram } from './types';
import { generateArchitectureSuite } from './services/localBackendService';
import { handleExport } from './utils/exportUtils';
import DiagramCanvas from './components/DiagramCanvas';
import ExportMenu from './components/ExportMenu';

const TEMPLATES = [
  {
    name: 'Advanced Use Case',
    content: 'A Banking System where Users can transfer funds, check balances, and open accounts. Admins can audit transactions. 2FA is required for transfers.'
  },
  {
    name: 'E-Commerce Checkout',
    content: 'Shopping system: User selects items, adds to Cart. Order created from Cart. Payment processed via Stripe API. Inventory updated after successful payment.'
  },
  {
    name: 'IoT Control System',
    content: 'Smart Home: Sensors report temperature and humidity to a Controller. Controller sends commands to Actuators. User monitors status via Mobile App.'
  }
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    requirements: TEMPLATES[1].content,
    isGenerating: false,
    isOptimizing: false,
    error: null,
    diagrams: null,
    activeTab: DiagramType.CLASS,
    isExporting: false
  });

  const [notification, setNotification] = useState<Notification | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleAction = async (optimize: boolean = false) => {
    if (!state.requirements.trim()) {
      setState(prev => ({ ...prev, error: "System specifications required." }));
      return;
    }

    setState(prev => ({ ...prev, isGenerating: !optimize, isOptimizing: optimize, error: null }));
    setNotification({ type: 'info', message: optimize ? 'Applying Architectural Patterns...' : 'Initializing Multi-Model Synthesis...' });

    try {
      const suite = await generateArchitectureSuite(state.requirements, optimize);
      setState(prev => ({
        ...prev,
        diagrams: suite,
        isGenerating: false,
        isOptimizing: false
      }));
      setNotification({ type: 'success', message: 'Model generated with high OOAD compliance.' });
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isGenerating: false, isOptimizing: false }));
      setNotification({ type: 'error', message: 'Engine logic failure. Refine input.' });
    }
  };

  const activeDiagram = useMemo(() => {
    if (!state.diagrams) return null;
    switch (state.activeTab) {
      case DiagramType.CLASS: return state.diagrams.class;
      case DiagramType.USE_CASE: return state.diagrams.useCase;
      case DiagramType.SEQUENCE: return state.diagrams.sequence;
      default: return null;
    }
  }, [state.diagrams, state.activeTab]);

  // Define the onExportRequest function to fix the "Cannot find name 'onExportRequest'" error
  const onExportRequest = async (format: ExportFormat) => {
    if (!activeDiagram) return;

    const exportElement = document.getElementById('diagram-export-root');
    if (!exportElement) {
      setNotification({ type: 'error', message: 'Export target not found.' });
      return;
    }

    setState(prev => ({ ...prev, isExporting: true }));
    setNotification({ type: 'info', message: `Exporting as ${format}...` });

    try {
      await handleExport(format, activeDiagram, exportElement);
      setNotification({ type: 'success', message: `Exported ${activeDiagram.title} successfully.` });
    } catch (err: any) {
      console.error("Export error:", err);
      setNotification({ type: 'error', message: `Export failed: ${err.message}` });
    } finally {
      setState(prev => ({ ...prev, isExporting: false }));
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden text-slate-200">

      {/* Dynamic Alerts */}
      {notification && (
        <div className="fixed top-8 right-8 z-[100] animate-in slide-in-from-right-10 fade-in duration-500">
          <div className={`glass px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 border-l-4 ${notification.type === 'success' ? 'border-l-emerald-500' :
            notification.type === 'error' ? 'border-l-rose-500' :
              'border-l-blue-500'
            }`}>
            <div className={`w-8 h-8 flex items-center justify-center rounded-2xl ${notification.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
              notification.type === 'error' ? 'bg-rose-500/20 text-rose-400' :
                'bg-blue-500/20 text-blue-400'
              }`}>
              <i className={`fa-solid ${notification.type === 'success' ? 'fa-check-double' :
                notification.type === 'error' ? 'fa-triangle-exclamation' :
                  'fa-satellite-dish'
                } text-xs`}></i>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black uppercase tracking-[0.1em] text-white/50">{notification.type}</span>
              <span className="text-sm font-bold tracking-tight">{notification.message}</span>
            </div>
          </div>
        </div>
      )}

      {/* Global Navbar */}
      <header className="h-24 glass-dark px-10 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i className="fa-solid fa-shapes text-white text-lg"></i>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white tracking-tight">
                UML Generator
              </h1>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Adaptive Logic Engine Active</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          {state.diagrams && (
            <div className="flex items-center p-1.5 glass rounded-2xl gap-1">
              {[DiagramType.CLASS, DiagramType.USE_CASE, DiagramType.SEQUENCE].map(type => (
                <button
                  key={type}
                  onClick={() => setState(prev => ({ ...prev, activeTab: type }))}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black transition-all uppercase tracking-widest ${state.activeTab === type
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  {type === 'CLASS' ? 'Class Model' : type.replace('_', ' ')}
                </button>
              ))}
            </div>
          )}
          <div className="h-10 w-[1px] bg-white/5"></div>
          <div className="flex items-center gap-4">
            {state.diagrams && <ExportMenu onExport={onExportRequest} disabled={state.isExporting} />}
            <button className="w-12 h-12 rounded-2xl glass flex items-center justify-center hover:bg-white/10 transition-all border border-white/5 group">
              <i className="fa-solid fa-user-gear text-slate-500 group-hover:text-blue-400 transition-colors"></i>
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden relative">
        {/* Background Decorative Blur */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

        {/* Requirements Deck (Left Sidebar) */}
        <aside className="w-[450px] glass border-r-0 flex flex-col shrink-0 z-40 m-6 rounded-[40px] shadow-2xl">
          <div className="p-10 flex flex-col flex-1 gap-10">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">Requirement Intake</h2>
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                </div>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">System Specification</h3>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Quick Templates</span>
              <div className="grid grid-cols-1 gap-2">
                {TEMPLATES.map(t => (
                  <button
                    key={t.name}
                    onClick={() => setState(prev => ({ ...prev, requirements: t.content }))}
                    className="text-left px-4 py-3 glass hover:bg-white/5 rounded-2xl border border-white/5 transition-all group flex items-center justify-between"
                  >
                    <span className="text-[11px] font-bold text-slate-400 group-hover:text-white transition-colors">{t.name}</span>
                    <i className="fa-solid fa-chevron-right text-[10px] text-slate-600 group-hover:text-blue-400"></i>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-4">
              <div className="flex-1 glass-dark rounded-3xl p-6 border border-white/5 group transition-all focus-within:border-blue-500/50">
                <textarea
                  value={state.requirements}
                  onChange={(e) => setState(prev => ({ ...prev, requirements: e.target.value }))}
                  placeholder="Describe system entities, actors, and behavioral flow..."
                  className="w-full h-full bg-transparent border-none focus:ring-0 resize-none text-slate-300 text-sm leading-relaxed placeholder:text-slate-700 font-medium"
                />
              </div>

              <div className="flex flex-col gap-3">
                <button
                  disabled={state.isGenerating || state.isOptimizing}
                  onClick={() => handleAction(false)}
                  className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all shadow-xl shadow-blue-500/20 active:scale-[0.98]"
                >
                  {state.isGenerating ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                  Synthesize Model
                </button>

                <button
                  disabled={state.isGenerating || state.isOptimizing || !state.diagrams}
                  onClick={() => handleAction(true)}
                  className="w-full py-4 glass hover:bg-white/5 disabled:opacity-30 text-white/70 rounded-[20px] font-bold text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all border border-white/5"
                >
                  {state.isOptimizing ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-microchip"></i>}
                  Auto-Optimize Architecture
                </button>
              </div>
            </div>

            {state.error && (
              <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-4">
                <i className="fa-solid fa-circle-nodes text-rose-500 mt-1"></i>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Logic Error</span>
                  <p className="text-xs text-rose-200/80 font-medium leading-relaxed mt-0.5">{state.error}</p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Viewport Canvas (Middle) */}
        <section className="flex-1 relative m-6 ml-0">
          <div className="w-full h-full glass rounded-[40px] shadow-2xl overflow-hidden relative">
            <DiagramCanvas diagram={activeDiagram} isLoading={state.isGenerating || state.isOptimizing} />

            {state.isExporting && (
              <div className="absolute inset-0 glass-dark z-[60] flex flex-col items-center justify-center animate-in fade-in duration-700">
                <div className="w-20 h-2 bg-blue-600 animate-pulse rounded-full mb-8"></div>
                <p className="text-white font-black tracking-[0.5em] uppercase text-xl animate-pulse">Encoding Assets</p>
              </div>
            )}
          </div>
        </section>

        {/* Knowledge Panel (Right Sidebar) */}
        <aside className="w-[380px] shrink-0 m-6 ml-0 space-y-6">
          {/* System Confidence */}
          <div className="glass p-8 rounded-[40px] shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Quality Index</span>
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">UML v{state.diagrams?.umlVersion || '2.5'}</span>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-end justify-between">
                <span className="text-3xl font-black text-white">
                  {state.diagrams ? Math.round(state.diagrams.confidence * 100) : '--'}
                  <span className="text-sm text-slate-600 ml-1">%</span>
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase mb-2">Confidence Score</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000"
                  style={{ width: `${(state.diagrams?.confidence || 0) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Detected Entities */}
          <div className="glass p-8 rounded-[40px] shadow-2xl flex-1 flex flex-col gap-6 max-h-[60%] overflow-hidden">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Parsed Components</h4>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {state.diagrams?.entities.map((entity, idx) => (
                <div key={idx} className="p-4 glass rounded-2xl flex flex-col gap-1 border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white truncate max-w-[150px]">{entity.name}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${entity.type === 'Class' ? 'bg-blue-500/10 text-blue-400' :
                      entity.type === 'Actor' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-slate-500/10 text-slate-400'
                      }`}>{entity.type}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-500/50" style={{ width: `${entity.relevance * 100}%` }}></div>
                    </div>
                    <span className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">REL {Math.round(entity.relevance * 100)}%</span>
                  </div>
                </div>
              )) || (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
                    <i className="fa-solid fa-list-check text-4xl mb-4"></i>
                    <p className="text-[10px] font-bold uppercase tracking-widest">No components parsed</p>
                  </div>
                )}
            </div>
          </div>
        </aside>
      </main>

      {/* Modern Footer StatusBar */}
      <footer className="h-10 glass border-t-0 px-10 flex items-center justify-between shrink-0 mb-6 mx-6 rounded-[20px]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 glow-active"></div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Core Engine: Stable</span>
          </div>
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-shield-halved text-slate-600 text-[10px]"></i>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Architect Security Level 4</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-slate-600">
          <i className="fa-brands fa-github hover:text-white cursor-pointer transition-colors"></i>
          <i className="fa-brands fa-discord hover:text-white cursor-pointer transition-colors"></i>
          <span className="text-[9px] font-bold uppercase tracking-widest">© 2025 UML Generator Studio</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
