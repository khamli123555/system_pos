import { X, Check } from 'lucide-react';

const TableSelectionModal = ({ isOpen, onClose, onSelect, occupiedTables = [], currentTable }) => {
    if (!isOpen) return null;

    const tables = Array.from({ length: 15 }, (_, i) => i + 1);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-fade-in transition-colors duration-300">
            <div className="w-full max-w-2xl bg-white dark:bg-dark-900 rounded-3xl border border-clair-border dark:border-dark-800 shadow-2xl overflow-hidden animate-scale-in transition-colors">

                <div className="flex items-center justify-between p-6 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-dark-900/50 transition-colors">
                    <h2 className="text-xl font-black text-clair-dark dark:text-white uppercase tracking-tight">Choisir une Table</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 grid grid-cols-3 md:grid-cols-5 gap-4">
                    {tables.map(num => {
                        const isOccupied = occupiedTables.includes(num.toString());
                        const isSelected = currentTable === num.toString();

                        let bgClass = "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-500 hover:border-emerald-500 hover:text-white dark:bg-emerald-600/20 dark:border-dark-800 dark:text-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white"; // Default Free
                        if (isOccupied) bgClass = "bg-red-50 border-red-200 text-red-500 hover:bg-red-500 hover:border-red-500 hover:text-white dark:bg-red-500/20 dark:border-red-500/30 dark:text-red-500 dark:hover:bg-red-600 dark:hover:text-white";
                        if (isSelected) bgClass = "bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/20";

                        // If occupied but selected (e.g. continuing order), keep orange but maybe show indicator
                        if (isSelected && isOccupied) bgClass = "bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-500/20";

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
