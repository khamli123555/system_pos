import { X, AlertTriangle } from 'lucide-react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel", isDanger = false, onOtherAction, otherActionText }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-md bg-dark-900 rounded-3xl border border-emerald-900/50 shadow-2xl overflow-hidden animate-scale-in">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-emerald-900/30 bg-emerald-950/20">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${isDanger ? 'bg-red-500/20 text-red-500' : 'bg-accent-500/20 text-accent-500'}`}>
                            <AlertTriangle size={24} />
                        </div>
                        <h2 className="text-xl font-black text-white uppercase tracking-tight">{title}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    <p className="text-gray-300 text-lg leading-relaxed font-medium">
                        {message}
                    </p>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-emerald-900/30 bg-dark-950 flex flex-col md:flex-row gap-3">
                    {onOtherAction && (
                        <button
                            onClick={onOtherAction}
                            className="py-3 px-4 rounded-xl border border-red-500/30 text-red-500/80 font-bold uppercase tracking-wider hover:bg-red-950/50 hover:text-red-400 transition-all md:mr-auto"
                        >
                            {otherActionText}
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="py-3 px-4 rounded-xl border border-emerald-800/30 text-gray-400 font-bold uppercase tracking-wider hover:bg-emerald-900/20 hover:text-white transition-all flex-1"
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
