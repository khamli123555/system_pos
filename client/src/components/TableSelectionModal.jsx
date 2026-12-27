import { X, Check } from 'lucide-react';

// Sleek architectural round dining table blueprint vector
const TableVisual = () => (
    <svg className="w-5 h-5 opacity-40 group-hover:opacity-80 transition-opacity z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="4.5" r="1.5" />
        <circle cx="12" cy="19.5" r="1.5" />
        <circle cx="4.5" cy="12" r="1.5" />
        <circle cx="19.5" cy="12" r="1.5" />
    </svg>
);

const TableSelectionModal = ({ isOpen, onClose, onSelect, occupiedTables = [], currentTable }) => {
    if (!isOpen) return null;

    const tables = Array.from({ length: 15 }, (_, i) => i + 1);
    const totalFree = tables.filter(num => !occupiedTables.includes(num.toString())).length;
    const totalOccupied = occupiedTables.length;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in transition-all duration-300">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in transition-all duration-350 relative">
                
                {/* Top Zellij Accent Line */}
                <div className="h-2.5 w-full bg-zellij absolute top-0 left-0 right-0" />

                {/* Header */}
                <div className="p-6 pt-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex items-center justify-between">
                    <div>
                        <h2 className="font-serif text-xl font-black text-[#005CA9] dark:text-white uppercase tracking-wider">
                            Plan de Table
                        </h2>
                        <div className="flex items-center gap-3 mt-1.5">
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/40 text-[#007A53] border border-emerald-100 dark:border-emerald-900/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {totalFree} Libres
                            </span>
                            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-red-50 dark:bg-red-950/40 text-red-500 border border-red-100 dark:border-red-900/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> {totalOccupied} Occupées
                            </span>
                        </div>
                    </div>
                    
                    <button
                        onClick={onClose}
                        className="p-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-750"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Tables Grid */}
                <div className="p-8 grid grid-cols-3 sm:grid-cols-5 gap-5 max-h-[60vh] overflow-y-auto no-scrollbar bg-moroccan-watermark dark:bg-none dark:bg-slate-900/50">
                    {tables.map(num => {
                        const isOccupied = occupiedTables.includes(num.toString());
                        const isSelected = currentTable === num.toString();

                        let cardStyle = "";
                        let statusText = "Libre";

                        if (isSelected) {
                            cardStyle = "bg-gradient-to-br from-[#d97706] to-amber-500 border-[#d97706] text-white shadow-xl shadow-amber-600/30 scale-102 ring-4 ring-amber-500/20";
                            statusText = isOccupied ? "En Cours" : "Sélection";
                        } else if (isOccupied) {
                            cardStyle = "bg-red-500/[0.03] border-red-200 text-red-500 dark:bg-red-500/5 dark:border-red-950 dark:text-red-400 hover:border-red-500 hover:bg-red-500/[0.08]";
                            statusText = "Occupée";
                        } else {
                            cardStyle = "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-[#007A53] hover:border-[#007A53] hover:bg-emerald-500/[0.04] dark:hover:bg-emerald-500/[0.06] shadow-sm";
                            statusText = "Libre";
                        }

                        return (
                            <button
                                key={num}
                                onClick={() => onSelect(num.toString())}
                                className={`group h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-2.5 transition-all duration-300 transform active:scale-95 cursor-pointer relative overflow-hidden ${cardStyle}`}
                            >
                                <TableVisual />

                                <span className="text-2xl font-black tracking-tight z-10 leading-none">{num}</span>
                                
                                <span className="text-[8px] font-black uppercase tracking-widest z-10 opacity-90">
                                    {statusText}
                                </span>

                                {isSelected && (
                                    <div className="absolute top-2 right-2 w-4.5 h-4.5 bg-white rounded-full flex items-center justify-center text-amber-600 shadow-sm animate-scale-in">
                                        <Check size={10} strokeWidth={4} />
                                    </div>
                                )}

                                {isOccupied && !isSelected && (
                                    <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 text-center select-none flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 text-[#005CA9]/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" />
                    </svg>
                    <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-slate-500">
                        Sélectionnez une table pour continuer ou ouvrir une commande
                    </span>
                </div>
            </div>
        </div>
    );
};

export default TableSelectionModal;
