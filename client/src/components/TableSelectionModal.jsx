import { X, Check } from 'lucide-react';

const TableSelectionModal = ({ isOpen, onClose, onSelect, occupiedTables = [], currentTable }) => {
    if (!isOpen) return null;

    const tables = Array.from({ length: 15 }, (_, i) => i + 1);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-2xl bg-dark-900 rounded-3xl border border-emerald-900/50 shadow-2xl overflow-hidden animate-scale-in">

                <div className="flex items-center justify-between p-6 border-b border-emerald-900/30 bg-emerald-950/20">
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">Choisir une Table</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 grid grid-cols-3 md:grid-cols-5 gap-4">
                    {tables.map(num => {
                        const isOccupied = occupiedTables.includes(num.toString());
                        const isSelected = currentTable === num.toString();

                        let bgClass = "bg-emerald-600/20 border-emerald-500/30 text-emerald-500 hover:bg-emerald-600 hover:text-white"; // Default Free
                        if (isOccupied) bgClass = "bg-red-500/20 border-red-500/30 text-red-500 hover:bg-red-600 hover:text-white";
                        if (isSelected) bgClass = "bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/20";

                        // If occupied but selected (e.g. continuing order), keep orange but maybe show indicator
                        if (isSelected && isOccupied) bgClass = "bg-orange-600 text-white border-orange-500 shadow-lg shadow-orange-500/20";

                        return (
                            <button
                                key={num}
                                onClick={() => onSelect(num.toString())}
                                className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all transform active:scale-95 ${bgClass}`}
                            >
                                <span className="text-2xl font-black">{num}</span>
                                <span className="text-[10px] uppercase font-bold tracking-wider">
                                    {isOccupied ? (isSelected ? 'En Cours' : 'Occupé') : 'Libre'}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TableSelectionModal;
