import React from 'react';
import { X, Printer, Download } from 'lucide-react';

const ReceiptModal = ({ isOpen, onClose, order, cart, tableNumber, autoPrint, paymentMethod }) => {
    if (!isOpen) return null;

    // autoPrint prop is ignored now per user request, we just show the modal with buttons.

    const subtotal = cart.reduce((acc, item) => acc + (parseFloat(item.price) * item.quantity), 0);
    const total = subtotal;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 print:p-0 print:bg-white transition-colors duration-300">
            <div className="relative w-full max-w-md bg-white dark:bg-dark-900 rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none border border-clair-border dark:border-dark-800 transition-colors">
                {/* Header - Hidden on print */}
                <div className="flex items-center justify-between p-4 border-b border-clair-border dark:border-dark-800 bg-gray-50 dark:bg-dark-900/50 print:hidden transition-colors">
                    <h3 className="text-lg font-bold text-clair-dark dark:text-white">Facture</h3>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/5 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Receipt Content */}
                <div className="p-8 print:p-4 text-clair-dark dark:text-gray-200 font-mono text-sm leading-relaxed bg-white dark:bg-dark-950 transition-colors" id="receipt-content">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-500">RESTAURANT RESTRO</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">ben karrich tetouan</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Tél: +212 7 22 50 22 66</p>
                        <div className="mt-4 border-y border-dashed border-clair-border dark:border-dark-800 py-2">
                            <p className="uppercase font-bold text-clair-dark dark:text-gray-200">Reçu Client</p>
                            <p className="text-gray-600 dark:text-gray-400">Date: {new Date().toLocaleString()}</p>
                            <p className="text-gray-600 dark:text-gray-400">Table: {tableNumber || 'Takeaway'}</p>
                            <p className="text-gray-600 dark:text-gray-400">Order ID: #ORD-{order?.id || order?.orderId || 'N/A'}</p>
                        </div>
                    </div>

                    <div className="space-y-3 mb-6">
                        <div className="flex justify-between font-bold border-b border-clair-border dark:border-dark-800 pb-1 text-xs uppercase text-gray-500 dark:text-gray-400">
                            <span>Description</span>
                            <div className="flex space-x-8">
                                <span>Qty</span>
                                <span>Total</span>
                            </div>
                        </div>
                        {cart.map((item, index) => (
                            <div key={index} className="flex justify-between items-start">
                                <div className="flex-1 pr-4">
                                    <p className="font-bold uppercase tracking-tight text-clair-dark dark:text-gray-200">{item.name}</p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400">Unit: {parseFloat(item.price).toFixed(2)} MAD</p>
                                    {item.notes && (
                                        <p className="text-[9px] font-semibold text-[#007A53] mt-0.5 border-l border-emerald-500/30 pl-1.5 leading-normal">
                                            {item.notes}
                                        </p>
                                    )}
                                </div>
                                <div className="flex space-x-8 tabular-nums text-clair-dark dark:text-white">
                                    <span>{item.quantity}</span>
                                    <span className="font-bold">{(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-dashed border-clair-border dark:border-dark-800 pt-4 space-y-1 text-right">
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Subtotal:</span>
                            <span className="tabular-nums text-clair-dark dark:text-white">{subtotal.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t border-clair-border dark:border-dark-800 pt-2 mt-2">
                            <span className="text-emerald-800 dark:text-emerald-500">TOTAL:</span>
                            <span className="text-emerald-800 dark:text-emerald-500 tabular-nums">{total.toFixed(2)} MAD</span>
                        </div>
                    </div>

                    <div className="mt-8 text-center text-[10px] text-gray-500 dark:text-gray-400 border-t border-clair-border dark:border-dark-800 pt-4">
                        <p className="font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Mode de Paiement: {paymentMethod || 'Espèces'}</p>
                        <p>Merci de votre visite!</p>
                        <p>Suivez-nous sur Instagram @Restroelkhamlichi</p>
                    </div>
                </div>

                {/* Footer Actions - Hidden on print */}
                <div className="flex gap-3 p-4 bg-gray-50 dark:bg-dark-900/50 border-t border-clair-border dark:border-dark-800 print:hidden transition-colors">
                    <button
                        onClick={handlePrint}
                        className="flex-1 flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white py-3 rounded-xl font-bold transition-all transform active:scale-95 shadow-md"
                    >
                        <Printer size={18} />
                        Print Facture
                    </button>
                    <button
                        onClick={onClose}
                        className="flex-1 flex items-center justify-center gap-2 bg-white dark:bg-dark-800 border border-clair-border dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700 text-gray-700 dark:text-white py-3 rounded-xl font-bold transition-all shadow-sm"
                    >
                        Annuler
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReceiptModal;
