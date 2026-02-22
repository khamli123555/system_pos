import { useState, useEffect } from 'react';
import { X, CreditCard, Banknote, Printer, RotateCcw } from 'lucide-react';

const OrderDetailsModal = ({ isOpen, onClose, order, onPay, onRefund, onPrint }) => {
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash', 'card'
    const [amountGiven, setAmountGiven] = useState('');

    useEffect(() => {
        if (isOpen && order) {
            setPaymentMethod('cash');
            setAmountGiven(order.total_amount || '');
        }
    }, [isOpen, order]);

    if (!isOpen || !order) return null;

    const total = parseFloat(order.total_amount) || 0;
    const given = parseFloat(amountGiven) || 0;
    const change = given >= total ? given - total : 0;

    const handlePay = () => {
        if (paymentMethod === 'cash' && given < total) {
            alert('Montant insuffisant');
            return;
        }
        onPay(order, paymentMethod, given);
    };

    const isPaid = order.status === 'PAID';
    const isRefunded = order.status === 'REFUNDED';
    const isPending = !isPaid && !isRefunded;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white dark:bg-dark-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-clair-border dark:border-dark-800">

                {/* Left Side: Order Details */}
                <div className="flex-1 p-6 border-r border-clair-border dark:border-dark-800 flex flex-col bg-gray-50 dark:bg-dark-950">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-xl font-black text-clair-dark dark:text-white uppercase tracking-widest">Commande #{order.id}</h2>
                            <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-1 uppercase">Table {order.table_number || 'Emporter'}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-widest ${order.status === 'READY_FOR_PAYMENT' ? 'bg-red-500 text-white animate-pulse' :
                            order.status === 'PAID' ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' :
                                order.status === 'REFUNDED' ? 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400' :
                                    'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400'
                            }`}>
                            {order.status === 'READY_FOR_PAYMENT' ? 'Paiement Demandé' : order.status}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 no-scrollbar space-y-3 mb-6">
                        {order.OrderItems?.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-white dark:bg-dark-900 p-3 rounded-xl border border-clair-border dark:border-dark-800 shadow-sm">
                                <div>
                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{item.Product?.name || 'Item'}</p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase">{item.quantity} x {parseFloat(item.price_at_time).toFixed(2)} MAD</p>
                                </div>
                                <span className="text-sm font-black text-clair-dark dark:text-white">
                                    {(item.quantity * parseFloat(item.price_at_time)).toFixed(2)} MAD
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-dashed border-gray-300 dark:border-dark-800 pt-4 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">
                            <span>Sous-total</span>
                            <span>{total.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">
                            <span>TVA (Incluse)</span>
                            <span>0.00 MAD</span>
                        </div>
                        <div className="flex justify-between text-lg font-black text-orange-600 dark:text-emerald-500 pt-2 border-t border-gray-200 dark:border-dark-800">
                            <span>TOTAL</span>
                            <span>{total.toFixed(2)} MAD</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Payment Logic & Actions */}
                <div className="w-full md:w-80 p-6 flex flex-col bg-white dark:bg-dark-900">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">Actions</h3>
                        <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-dark-800 rounded-full text-gray-500 hover:text-red-500 transition-colors">
                            <X size={16} />
                        </button>
                    </div>

                    {isPending ? (
                        <div className="flex-1 flex flex-col">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Méthode de paiement</label>
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <button
                                    onClick={() => setPaymentMethod('cash')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'cash' ? 'bg-orange-50 dark:bg-emerald-900/30 border-orange-500 dark:border-emerald-500 text-orange-600 dark:text-emerald-400' : 'bg-gray-50 dark:bg-dark-950 border-gray-200 dark:border-dark-800 text-gray-400 hover:border-orange-300 dark:hover:border-emerald-700'}`}
                                >
                                    <Banknote size={24} className="mb-2" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Espèces</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('card')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${paymentMethod === 'card' ? 'bg-orange-50 dark:bg-emerald-900/30 border-orange-500 dark:border-emerald-500 text-orange-600 dark:text-emerald-400' : 'bg-gray-50 dark:bg-dark-950 border-gray-200 dark:border-dark-800 text-gray-400 hover:border-orange-300 dark:hover:border-emerald-700'}`}
                                >
                                    <CreditCard size={24} className="mb-2" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Carte</span>
                                </button>
                            </div>

                            {paymentMethod === 'cash' && (
                                <div className="mb-6 space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Montant Reçu (MAD)</label>
                                        <input
                                            type="number"
                                            value={amountGiven}
                                            onChange={(e) => setAmountGiven(e.target.value)}
                                            className="w-full bg-gray-50 dark:bg-dark-950 border border-gray-200 dark:border-dark-800 rounded-xl px-4 py-3 outline-none focus:border-orange-500 dark:focus:border-emerald-500 font-bold text-lg text-clair-dark dark:text-white"
                                        />
                                    </div>
                                    <div className="bg-gray-100 dark:bg-dark-800 rounded-xl p-4 flex justify-between items-center">
                                        <span className="text-xs font-bold text-gray-500 uppercase">Monnaie à rendre</span>
                                        <span className={`text-lg font-black ${change > 0 ? 'text-orange-500 dark:text-emerald-400' : 'text-gray-400'}`}>{change.toFixed(2)} MAD</span>
                                    </div>
                                </div>
                            )}

                            <div className="mt-auto space-y-3">
                                <button
                                    onClick={handlePay}
                                    className="w-full bg-orange-500 hover:bg-orange-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white py-4 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-orange-500/30 dark:shadow-emerald-900/30 transition-all active:scale-95"
                                >
                                    Encaisser {total.toFixed(0)} MAD
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col justify-center space-y-4">
                            {isPaid && (
                                <button
                                    onClick={() => onPrint(order)}
                                    className="w-full flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 py-4 rounded-xl font-black uppercase tracking-widest transition-all"
                                >
                                    <Printer size={18} /> Réimprimer Facture
                                </button>
                            )}

                            {(isPaid && !isRefunded) && (
                                <button
                                    onClick={() => {
                                        if (window.confirm("Êtes-vous sûr de vouloir rembourser cette commande ?")) {
                                            onRefund(order);
                                        }
                                    }}
                                    className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 py-4 rounded-xl font-black uppercase tracking-widest transition-all"
                                >
                                    <RotateCcw size={18} /> Effectuer un Remboursement
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsModal;
