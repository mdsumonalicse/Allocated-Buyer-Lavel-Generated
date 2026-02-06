
import React, { useState, useMemo, useEffect } from 'react';
import { LabelItem, GridConfig, GlobalConfig, LabelMode, ArrowDirection } from './types';
import { DEFAULT_GRID, DEFAULT_GLOBAL, SAMPLE_ITEMS, STICKER_ITEMS } from './constants';
import { Label } from './components/Label';
import { 
  Plus, 
  Trash2, 
  LayoutGrid,
  FileArchive,
  Loader2,
  CheckCircle2,
  Layers,
  Users,
  Settings2,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Type,
  MoveVertical,
  ArrowRightLeft,
  ShoppingBag,
  User,
  Scissors,
  Save,
  Code
} from 'lucide-react';

const App: React.FC = () => {
  // Mode selection
  const [labelMode, setLabelMode] = useState<LabelMode>(() => {
    const saved = localStorage.getItem('mondol_label_mode');
    return (saved as LabelMode) || 'buyer';
  });

  // Independent states for Buyer Mode
  const [buyerItems, setBuyerItems] = useState<LabelItem[]>(() => {
    const saved = localStorage.getItem('mondol_buyer_items');
    return saved ? JSON.parse(saved) : SAMPLE_ITEMS;
  });
  const [buyerConfig, setBuyerConfig] = useState<GlobalConfig>(() => {
    const saved = localStorage.getItem('mondol_buyer_config');
    return saved ? JSON.parse(saved) : DEFAULT_GLOBAL;
  });
  const [buyerGrid, setBuyerGrid] = useState<GridConfig>(() => {
    const saved = localStorage.getItem('mondol_buyer_grid');
    return saved ? JSON.parse(saved) : DEFAULT_GRID;
  });

  // Independent states for Item Mode
  const [itemItems, setItemItems] = useState<LabelItem[]>(() => {
    const saved = localStorage.getItem('mondol_item_items');
    // Using the new STICKER_ITEMS for the default item mode list
    return saved ? JSON.parse(saved) : STICKER_ITEMS;
  });
  const [itemConfig, setItemConfig] = useState<GlobalConfig>(() => {
    const saved = localStorage.getItem('mondol_item_config');
    return saved ? JSON.parse(saved) : { 
      ...DEFAULT_GLOBAL, 
      labelMode: 'item', 
      fontSizeHeader: 40,
      fontSizeBuyer: 33, 
      arrowDirection: 'alternate'
    };
  });
  const [itemGrid, setItemGrid] = useState<GridConfig>(() => {
    const saved = localStorage.getItem('mondol_item_grid');
    return saved ? JSON.parse(saved) : { ...DEFAULT_GRID, columns: 1, rows: 2, gapMm: 0 };
  });

  // UI States
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBuyersExpanded, setIsBuyersExpanded] = useState(true);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('mondol_label_mode', labelMode);
  }, [labelMode]);

  useEffect(() => {
    localStorage.setItem('mondol_buyer_items', JSON.stringify(buyerItems));
    localStorage.setItem('mondol_buyer_config', JSON.stringify(buyerConfig));
    localStorage.setItem('mondol_buyer_grid', JSON.stringify(buyerGrid));
  }, [buyerItems, buyerConfig, buyerGrid]);

  useEffect(() => {
    localStorage.setItem('mondol_item_items', JSON.stringify(itemItems));
    localStorage.setItem('mondol_item_config', JSON.stringify(itemConfig));
    localStorage.setItem('mondol_item_grid', JSON.stringify(itemGrid));
  }, [itemItems, itemConfig, itemGrid]);

  // Derived Values based on current mode
  const currentItems = labelMode === 'buyer' ? buyerItems : itemItems;
  const currentConfig = labelMode === 'buyer' ? buyerConfig : itemConfig;
  const currentGrid = labelMode === 'buyer' ? buyerGrid : itemGrid;

  // Update handlers
  const addItem = () => {
    const newItem = { id: Math.random().toString(36).substr(2, 9), name: "New Entry" };
    if (labelMode === 'buyer') setBuyerItems([...buyerItems, newItem]);
    else setItemItems([...itemItems, newItem]);
    if (!isBuyersExpanded) setIsBuyersExpanded(true);
  };

  const removeItem = (id: string) => {
    if (labelMode === 'buyer') setBuyerItems(buyerItems.filter(l => l.id !== id));
    else setItemItems(itemItems.filter(l => l.id !== id));
  };

  const updateItem = (id: string, name: string) => {
    if (labelMode === 'buyer') setBuyerItems(buyerItems.map(l => l.id === id ? { ...l, name } : l));
    else setItemItems(itemItems.map(l => l.id === id ? { ...l, name } : l));
  };

  const updateConfig = (updates: Partial<GlobalConfig>) => {
    if (labelMode === 'buyer') setBuyerConfig(prev => ({ ...prev, ...updates }));
    else setItemConfig(prev => ({ ...prev, ...updates }));
  };

  const updateGrid = (updates: Partial<GridConfig>) => {
    if (labelMode === 'buyer') setBuyerGrid(prev => ({ ...prev, ...updates }));
    else setItemGrid(prev => ({ ...prev, ...updates }));
  };

  const switchMode = (mode: LabelMode) => {
    setLabelMode(mode);
  };

  const labelsPerPage = currentGrid.columns * currentGrid.rows;
  const pages = useMemo(() => {
    return currentItems.map(item => Array.from({ length: labelsPerPage }, () => item));
  }, [currentItems, labelsPerPage]);

  const handleDownloadZip = async () => {
    if (isExporting) return;
    const html2canvas = (window as any).html2canvas;
    const jsPDF = (window as any).jspdf?.jsPDF || (window as any).jsPDF;
    const JSZip = (window as any).JSZip;
    const saveAs = (window as any).saveAs;
    if (!html2canvas || !jsPDF || !JSZip || !saveAs) {
      alert("Required libraries not fully loaded.");
      return;
    }
    setIsExporting(true);
    setExportSuccess(false);
    try {
      const zip = new JSZip();
      const pageElements = document.querySelectorAll('.a4-page');
      for (let i = 0; i < pageElements.length; i++) {
        const element = pageElements[i] as HTMLElement;
        const itemName = currentItems[i]?.name || `Page_${i+1}`;
        element.classList.add('is-capturing');
        await new Promise(resolve => setTimeout(resolve, 300));
        const canvas = await html2canvas(element, {
          scale: 2.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
          width: 210 * 3.7795,
          height: 297 * 3.7795
        });
        element.classList.remove('is-capturing');
        const imgData = canvas.toDataURL('image/jpeg', 0.9);
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        const pdfBlob = pdf.output('blob');
        const finalFileName = `${i + 1}_${itemName.replace(/[^a-z0-9]/gi, '_')}.pdf`;
        zip.file(finalFileName, pdfBlob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `Mondol_Labels_${labelMode}.zip`);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Export failed.");
    } finally {
      setIsExporting(false);
    }
  };

  const FontSizeControl = ({ label, value, onChange }: { label: string, value: number, onChange: (val: number) => void }) => (
    <div className="flex items-center justify-between py-4">
      <div className="flex items-center gap-3">
        <Type className="w-5 h-5 text-indigo-400" />
        <span className="text-[12px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <input 
          type="number"
          value={value}
          onChange={e => onChange(Math.max(1, parseInt(e.target.value) || 1))}
          className="w-24 text-right bg-slate-100 text-indigo-900 font-black rounded-2xl px-4 py-3 text-xl outline-none border border-slate-200 focus:border-indigo-500 focus:ring-8 focus:ring-indigo-500/10 transition-all shadow-sm"
        />
        <span className="text-[12px] font-black text-slate-400 uppercase">PX</span>
      </div>
    </div>
  );

  const renderSidebar = () => (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-10 bg-white overscroll-contain">
      {/* Design Mode Switch */}
      <section>
        <div className="flex items-center gap-3 mb-6 text-slate-400 border-b border-slate-100 pb-4">
          <Layers className="w-5 h-5" />
          <h2 className="text-[12px] font-black uppercase tracking-[0.25em] text-center w-full">SWITCH DESIGN MODE</h2>
        </div>
        
        <div className="relative p-2 bg-slate-100 rounded-[2.5rem] shadow-inner flex gap-2">
          <button 
            onClick={() => switchMode('buyer')}
            className={`flex-1 relative z-10 flex items-center justify-center gap-3 py-5 rounded-[2.2rem] text-[13px] font-black uppercase tracking-widest transition-all duration-300 ${labelMode === 'buyer' ? 'bg-white text-indigo-700 shadow-2xl ring-1 ring-black/5 scale-[1.02]' : 'text-slate-500 hover:bg-slate-200/50'}`}
          >
            <User className={`w-5 h-5 ${labelMode === 'buyer' ? 'text-indigo-600' : 'text-slate-400'}`} />
            Buyer
          </button>
          
          <button 
            onClick={() => switchMode('item')}
            className={`flex-1 relative z-10 flex items-center justify-center gap-3 py-5 rounded-[2.2rem] text-[13px] font-black uppercase tracking-widest transition-all duration-300 ${labelMode === 'item' ? 'bg-white text-red-600 shadow-2xl ring-1 ring-red-500/10 scale-[1.02]' : 'text-slate-500 hover:bg-slate-200/50'}`}
          >
            <ShoppingBag className={`w-5 h-5 ${labelMode === 'item' ? 'text-red-600' : 'text-slate-400'}`} />
            Item
          </button>
        </div>
      </section>

      {/* Layout Grid Controls */}
      {labelMode !== 'item' && (
        <section>
          <div className="flex items-center gap-3 mb-6 text-indigo-600 border-b border-indigo-50 pb-3">
            <LayoutGrid className="w-5 h-5" />
            <h2 className="text-[13px] font-black uppercase tracking-widest">Layout Grid</h2>
          </div>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="space-y-2">
              <label className="text-[12px] font-black text-slate-500 uppercase tracking-wider pl-1">Columns</label>
              <input 
                type="number" 
                inputMode="numeric" 
                value={currentGrid.columns} 
                onChange={e => updateGrid({ columns: Math.max(1, parseInt(e.target.value) || 1)})} 
                className="w-full bg-slate-100 border border-slate-300 rounded-2xl px-4 py-4 text-lg font-black text-slate-950 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[12px] font-black text-slate-500 uppercase tracking-wider pl-1">Rows</label>
              <input 
                type="number" 
                inputMode="numeric" 
                value={currentGrid.rows} 
                onChange={e => updateGrid({ rows: Math.max(1, parseInt(e.target.value) || 1)})} 
                className="w-full bg-slate-100 border border-slate-300 rounded-2xl px-4 py-4 text-lg font-black text-slate-950 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" 
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[13px] font-black text-slate-500">
              <span className="uppercase tracking-widest">Internal Gap</span>
              <span className="text-indigo-900 font-black text-lg">{currentGrid.gapMm}mm</span>
            </div>
            <input type="range" min="0" max="25" step="0.5" value={currentGrid.gapMm} onChange={e => updateGrid({ gapMm: parseFloat(e.target.value) || 0})} className="w-full h-2.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
          </div>
        </section>
      )}

      {/* Style Config Controls */}
      <section>
        <div className="flex items-center gap-3 mb-6 text-indigo-600 border-b border-indigo-50 pb-3">
          <Settings2 className="w-5 h-5" />
          <h2 className="text-[13px] font-black uppercase tracking-widest">Global Styles</h2>
        </div>
        
        <div className="space-y-8">
          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3 text-[12px] font-black text-indigo-600 uppercase tracking-widest">
                <MoveVertical className="w-4 h-4" />
                <span>Nudge Alignment</span>
              </div>
              <span className="text-[12px] font-black bg-white px-3 py-1 rounded-lg border border-slate-300 text-slate-950">{currentConfig.verticalOffset}px</span>
            </div>
            <input type="range" min="-150" max="150" step="1" value={currentConfig.verticalOffset} onChange={e => updateConfig({ verticalOffset: parseInt(e.target.value) || 0})} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
          </div>

          {labelMode === 'item' && (
             <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3 text-[12px] font-black text-amber-800 uppercase tracking-widest">
                  <Scissors className="w-5 h-5" />
                  <span>Hanging Space (Top)</span>
                </div>
                <span className="text-[13px] font-black bg-white px-3 py-1 rounded-lg border border-amber-300 text-slate-950 shadow-sm">{currentConfig.itemModeTopGap}px</span>
              </div>
              <input type="range" min="0" max="400" step="5" value={currentConfig.itemModeTopGap} onChange={e => updateConfig({ itemModeTopGap: parseInt(e.target.value) || 0})} className="w-full h-2.5 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600" />
              <p className="text-[10px] text-amber-700 mt-2 font-black uppercase tracking-wider text-center">String allocation space for top of label.</p>
            </div>
          )}

          <div className="space-y-6 divide-y-2 divide-slate-100">
            {labelMode === 'buyer' && (
              <div className="space-y-2 pb-6">
                <label className="text-[12px] font-black text-slate-500 uppercase tracking-widest pl-1">Header Label</label>
                <input 
                  type="text" 
                  value={currentConfig.header1} 
                  onChange={e => updateConfig({ header1: e.target.value })} 
                  className="w-full bg-slate-100 border border-slate-300 rounded-2xl px-5 py-4 text-lg font-black text-slate-950 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                />
              </div>
            )}
            
            <FontSizeControl label="Header Size" value={currentConfig.fontSizeHeader} onChange={val => updateConfig({ fontSizeHeader: val })} />
            <FontSizeControl label="Name Size" value={currentConfig.fontSizeBuyer} onChange={val => updateConfig({ fontSizeBuyer: val })} />

            {labelMode === 'buyer' && (
              <div className="pt-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[12px] font-black text-slate-500 uppercase tracking-widest pl-1">Bottom Label</label>
                  <input 
                    type="text" 
                    value={currentConfig.itemGroup} 
                    onChange={e => updateConfig({ itemGroup: e.target.value })} 
                    className="w-full bg-slate-100 border border-slate-300 rounded-2xl px-5 py-4 text-lg font-black text-slate-950 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm" 
                  />
                </div>
                <FontSizeControl label="Bottom Size" value={currentConfig.fontSizeGroup} onChange={val => updateConfig({ fontSizeGroup: val })} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Item List / Entries */}
      <section className="pt-10 border-t border-slate-100 pb-32">
        <div className="flex items-center justify-between mb-6 border-b border-indigo-50 pb-3 cursor-pointer" onClick={() => setIsBuyersExpanded(!isBuyersExpanded)}>
          <div className="flex items-center gap-3 text-indigo-600">
            {isBuyersExpanded ? <ChevronDown className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
            <Users className="w-6 h-6" />
            <h2 className="text-[13px] font-black uppercase tracking-[0.2em]">{labelMode === 'buyer' ? 'Buyers' : 'Items'}</h2>
          </div>
          <button onClick={(e) => { e.stopPropagation(); addItem(); }} className="p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-2xl transition-all active:scale-95 shadow-sm"><Plus className="w-5 h-5" /></button>
        </div>
        {isBuyersExpanded && (
          <div className="space-y-5">
            {currentItems.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-4 group/item">
                <span className="text-[12px] font-black text-slate-300 w-8">{idx + 1}</span>
                <input 
                  className="flex-1 bg-slate-100 border border-slate-300 rounded-2xl px-5 py-4 text-lg font-black text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-md" 
                  value={item.name} 
                  onChange={e => updateItem(item.id, e.target.value)} 
                  placeholder="Enter name..."
                />
                <button onClick={() => removeItem(item.id)} className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-5 h-5" /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-slate-950 font-sans overflow-hidden">
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between no-print sticky top-0 z-[70] shadow-sm">
        <div className="flex items-center gap-5">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden p-3 text-slate-600 hover:bg-slate-100 rounded-2xl transition-colors active:scale-90">
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="bg-slate-900 p-3 rounded-2xl shadow-2xl shrink-0">
            <Layers className="text-white w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <h1 className="text-sm md:text-2xl font-black text-slate-900 leading-none uppercase tracking-tighter">Mondol Intimates Ltd</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-[8px] md:text-[10px] text-indigo-600 font-black uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
                PRO LABEL ENGINE
              </span>
              <div className="flex items-center gap-1.5 text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest border-l border-slate-200 pl-3">
                <Code className="w-3 h-3" />
                Dev: MD SUMON ALI
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 md:gap-5">
           <button 
             onClick={() => {
               const confirmation = window.confirm(`Clear all ${labelMode} data? This cannot be undone.`);
               if (confirmation) {
                 if (labelMode === 'buyer') {
                   setBuyerItems(SAMPLE_ITEMS);
                   setBuyerConfig(DEFAULT_GLOBAL);
                   setBuyerGrid(DEFAULT_GRID);
                 } else {
                   setItemItems(STICKER_ITEMS); // Reset specifically to new sticker list
                   setItemConfig({ 
                     ...DEFAULT_GLOBAL, 
                     labelMode: 'item', 
                     fontSizeHeader: 40, 
                     fontSizeBuyer: 33, 
                     arrowDirection: 'alternate' 
                   });
                   setItemGrid({ ...DEFAULT_GRID, columns: 1, rows: 2, gapMm: 0 });
                 }
               }
             }}
             className="hidden sm:flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-white text-slate-500 border border-slate-200 font-black text-[11px] tracking-widest hover:bg-red-50 hover:text-red-600 hover:border-red-100 active:scale-95 transition-all shadow-sm"
           >
             <Trash2 className="w-4 h-4" />
             RESET
           </button>
           
           <button onClick={handleDownloadZip} disabled={isExporting} className={`flex items-center gap-3 px-6 md:px-12 py-4 rounded-2xl transition-all font-black border text-[12px] tracking-[0.15em] shadow-2xl active:scale-95 ${exportSuccess ? 'bg-green-600 border-green-600 text-white' : 'bg-slate-900 text-white hover:bg-black border-slate-900'}`}>
            {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : exportSuccess ? <CheckCircle2 className="w-5 h-5" /> : <FileArchive className="w-5 h-5" />}
            <span className="hidden sm:inline">{isExporting ? 'EXPORTING...' : exportSuccess ? 'READY' : 'GENERATE ZIP'}</span>
            <span className="sm:hidden">{isExporting ? '...' : 'ZIP'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        <aside className="hidden md:flex w-[450px] bg-white border-r border-slate-200 flex-col no-print overflow-hidden shadow-2xl z-20">{renderSidebar()}</aside>
        <div className={`md:hidden fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-md transition-opacity duration-500 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)} />
        <aside className={`md:hidden fixed left-0 top-0 bottom-0 w-[90%] max-w-md bg-white z-[65] shadow-2xl flex flex-col sidebar-mobile ${isSidebarOpen ? '' : 'closed'}`} onClick={(e) => e.stopPropagation()}>
          <div className="p-6 border-b flex items-center justify-between sticky top-0 bg-white z-[66]">
            <span className="font-black text-indigo-600 uppercase tracking-widest text-[12px]">Configuration Settings</span>
            <button onClick={() => setIsSidebarOpen(false)} className="p-3 text-slate-400 hover:bg-slate-50 rounded-full"><X className="w-8 h-8" /></button>
          </div>
          {renderSidebar()}
        </aside>

        <div className="flex-1 overflow-y-auto bg-[#0f172a] custom-scrollbar scroll-smooth">
          <div id="print-area-id" className="preview-container">
            {pages.map((pageItems, pageIdx) => (
              <div key={pageIdx} className="page-container">
                <div className="a4-page relative shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)]">
                   <div className="a4-grid-container" style={{ gridTemplateColumns: `repeat(${currentGrid.columns}, 1fr)`, gridTemplateRows: `repeat(${currentGrid.rows}, 1fr)`, padding: `${currentGrid.marginMm}mm`, gap: `${currentGrid.gapMm}mm` }}>
                    {pageItems.map((item, labelIdx) => (
                      <Label key={`${item.id}-${labelIdx}`} item={item} config={currentConfig} index={labelIdx} />
                    ))}
                  </div>

                  {labelMode === 'item' && currentGrid.rows === 2 && (
                    <div className="absolute top-1/2 left-0 w-full border-t-[2px] border-slate-300 border-dashed pointer-events-none z-[100] opacity-40" />
                  )}

                  <div data-html2canvas-ignore="true" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[12px] font-black text-white/50 bg-black/60 px-8 py-3 rounded-full no-print uppercase tracking-[0.4em] backdrop-blur-3xl border border-white/10 whitespace-nowrap shadow-2xl">
                    {labelMode.toUpperCase()} SHEET {pageIdx + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      
      {/* Auto-save indicator */}
      <div className="fixed bottom-6 right-6 bg-emerald-600/95 backdrop-blur-xl text-white px-6 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest flex items-center gap-3 shadow-2xl z-[80] no-print ring-1 ring-white/20">
        <div className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse shadow-[0_0_12px_rgba(110,231,183,1)]" />
        Autosaved
      </div>
    </div>
  );
};

export default App;
