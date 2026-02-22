import { X, AlertTriangle } from 'lucide-react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel", isDanger = false, onOtherAction, otherActionText }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-fade-in transition-colors duration-300">
            <div className="w-full max-w-md bg-white dark:bg-dark-900 rounded-3xl border border-clair-border dark:border-dark-800 shadow-2xl overflow-hidden animate-scale-in transition-colors">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-dark-900/50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${isDanger ? 'bg-red-50 dark:bg-red-500/20 text-red-500' : 'bg-accent-50 dark:bg-accent-500/20 text-accent-600 dark:text-accent-500'}`}>
                            <AlertTriangle size={24} />
                        </div>
                        <h2 className="text-xl font-black text-clair-dark dark:text-white uppercase tracking-tight">{title}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed font-medium transition-colors">
                        {message}
                    </p>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-clair-border dark:border-dark-800 bg-white dark:bg-dark-950 flex flex-col md:flex-row gap-3 transition-colors">
                    {onOtherAction && (
                        <button
                            onClick={onOtherAction}
                            className="py-3 px-4 rounded-xl border border-red-200 dark:border-red-500/30 text-red-500 dark:text-red-500/80 font-bold uppercase tracking-wider hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 transition-all md:mr-auto"
                        >
                            {otherActionText}
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="py-3 px-4 rounded-xl border border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-white transition-all flex-1"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`py-3 px-4 rounded-xl font-black uppercase tracking-wider text-white shadow-lg transition-all transform active:scale-95 flex-1 ${isDanger
                            ? 'bg-red-600 hover:bg-red-500 shadow-red-900/20'
                            : 'bg-accent-600 hover:bg-accent-500 shadow-accent-900/20'
                            }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
