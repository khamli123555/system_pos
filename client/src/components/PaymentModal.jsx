import React, { useState, useEffect } from 'react';
import { CreditCard, Banknote, X, CheckCircle, Calculator, Users, PlusCircle } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const PaymentModal = ({ isOpen, onClose, onConfirm, totalAmount, tableNumber }) => {
    if (!isOpen) return null;

    const [method, setMethod] = useState('cash'); // 'cash' | 'card' | 'mixed'
    const [amountReceived, setAmountReceived] = useState('');
    const [splitCount, setSplitCount] = useState(1);
    const [tipAmount, setTipAmount] = useState(0);
    const [tipType, setTipType] = useState('flat'); // 'flat' | 'percent'

    // Reset state when opening
    useEffect(() => {
        if (isOpen) {
            setMethod('cash');
            setAmountReceived('');
            setSplitCount(1);
            setTipAmount(0);
            setTipType('flat');
        }
    }, [isOpen]);

    const calculateTip = () => {
        if (tipType === 'percent') {
            return totalAmount * (tipAmount / 100);
        }
        return tipAmount;
    };

    const finalTotal = totalAmount + calculateTip();
    const splitAmount = finalTotal / splitCount;

    const change = method === 'cash' && amountReceived ? (parseFloat(amountReceived) - splitAmount) : 0;
    const isAmountValid = method === 'card' || (parseFloat(amountReceived) >= splitAmount);

    const handleConfirm = () => {
        if (method === 'cash' && !isAmountValid) {
            toast.error('Montant insuffisant');
            return;
        }
        onConfirm({
            method,
            amountReceived: method === 'cash' ? parseFloat(amountReceived) : splitAmount,
            change: method === 'cash' ? change : 0,
            splitCount,
            tipAmount: calculateTip()
        });
    };

    const quickAmounts = [10, 20, 50, 100, 200];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-md animate-fade-in transition-colors duration-300 overflow-y-auto">
            <div className="w-full max-w-4xl bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 rounded-3xl shadow-2xl animate-slide-up flex flex-col md:flex-row overflow-hidden my-auto transition-colors">

                {/* Left Side: Summary */}
                <div className="md:w-[40%] bg-clair-card dark:bg-dark-950 p-6 flex flex-col justify-between border-r border-clair-border dark:border-dark-800 transition-colors">
                    <div>
                        <h3 className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest text-xs mb-1">Total Commande</h3>
                        <div className="text-2xl font-black text-clair-dark dark:text-white mb-2">
                            {totalAmount.toFixed(2)} <span className="text-sm text-emerald-600 dark:text-emerald-500">MAD</span>
                        </div>
                        
                        {tipAmount > 0 && (
                            <div className="text-sm font-bold text-orange-500 mb-2">
                                + Pourboire: {calculateTip().toFixed(2)} MAD
                            </div>
                        )}

                        <div className="my-4 border-t border-dashed border-gray-300 dark:border-gray-700"></div>

                        <h3 className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest text-xs mb-1">
                            {splitCount > 1 ? `A Payer (par personne)` : 'Total à Payer'}
                        </h3>
                        <div className="text-4xl font-black text-clair-dark dark:text-white mb-6">
                            {splitAmount.toFixed(2)} <span className="text-lg text-emerald-600 dark:text-emerald-500">MAD</span>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-emerald-50 dark:bg-emerald-900/30 p-4 rounded-xl border border-emerald-100 dark:border-dark-800 transition-colors">
                                <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase block mb-1">Table</span>
                                <span className="text-clair-dark dark:text-white font-bold text-lg">{tableNumber}</span>
                            </div>

                            {method === 'cash' && (
                                <div className={clsx(
                                    "p-4 rounded-xl border transition-all",
                                    change >= 0 ? "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-100 dark:border-dark-800" : "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-500/30"
                                )}>
                                    <span className={clsx(
                                        "text-xs font-bold uppercase block mb-1",
                                        change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
                                    )}>Reste (Change)</span>
                                    <span className={clsx(
                                        "font-bold text-2xl transition-all",
                                        change >= 0 ? "text-emerald-600 dark:text-emerald-300" : "text-red-500 dark:text-red-400"
                                    )}>
                                        {Math.max(0, change).toFixed(2)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Side: Actions */}
                <div className="flex-1 p-6 md:p-8 bg-white dark:bg-dark-950 relative transition-colors h-[600px] overflow-y-auto">
                    <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-clair-dark dark:hover:text-white transition-colors">
                        <X size={24} />
                    </button>

                    <h2 className="text-2xl font-black text-clair-dark dark:text-white uppercase tracking-tight mb-6">Paiement</h2>

                    {/* Split & Tip section */}
                    <div className="flex flex-wrap gap-4 mb-6">
                        <div className="flex items-center gap-2 bg-gray-100 dark:bg-dark-800 p-2 rounded-xl">
                            <Users size={16} className="text-brand"/>
                            <span className="text-xs font-bold uppercase">Diviser:</span>
                            <div className="flex items-center gap-2">
                                <button className="px-2 bg-white dark:bg-dark-700 rounded shadow" onClick={() => setSplitCount(Math.max(1, splitCount - 1))}>-</button>
                                <span className="font-bold w-4 text-center text-sm">{splitCount}</span>
                                <button className="px-2 bg-white dark:bg-dark-700 rounded shadow" onClick={() => setSplitCount(splitCount + 1)}>+</button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 bg-gray-100 dark:bg-dark-800 p-2 rounded-xl flex-1 min-w-[200px]">
                            <PlusCircle size={16} className="text-orange-500"/>
                            <span className="text-xs font-bold uppercase">Pourboire:</span>
                            <div className="flex flex-1 items-center gap-1">
                                <input type="number" min="0" value={tipAmount} onChange={(e) => setTipAmount(parseFloat(e.target.value) || 0)} className="w-[60px] p-1 text-center bg-white dark:bg-dark-700 rounded border-none shadow focus:ring-1 focus:ring-orange-500 outline-none text-sm font-bold"/>
                                <select value={tipType} onChange={(e) => setTipType(e.target.value)} className="bg-white dark:bg-dark-700 p-1 rounded shadow border-none text-sm font-bold outline-none">
                                    <option value="flat">MAD</option>
                                    <option value="percent">%</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Method Selection */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <button
                            onClick={() => setMethod('cash')}
                            className={clsx(
                                "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95",
                                method === 'cash'
                                    ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                    : "bg-white dark:bg-dark-900 border-clair-border dark:border-dark-800 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/10"
                            )}
                        >
                            <Banknote size={24} />
                            <span className="font-bold text-xs uppercase tracking-wider">Espèces</span>
                        </button>
                        <button
                            onClick={() => setMethod('card')}
                            className={clsx(
                                "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all active:scale-95",
                                method === 'card'
                                    ? "bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20"
                                    : "bg-white dark:bg-dark-900 border-clair-border dark:border-dark-800 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10"
                            )}
                        >
                            <CreditCard size={24} />
                            <span className="font-bold text-xs uppercase tracking-wider">Carte</span>
                        </button>
                    </div>

                    {/* Cash Input */}
                    {method === 'cash' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="relative">
                                <input
                                    type="number"
                                    autoFocus
                                    placeholder="Montant Reçu"
                                    value={amountReceived}
                                    onChange={(e) => setAmountReceived(e.target.value)}
                                    className="w-full bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 rounded-xl px-5 py-4 text-2xl font-bold text-clair-dark dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-400 dark:placeholder:text-gray-600 transition-colors"
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
                                    <Calculator size={24} />
                                </div>
                            </div>

                            <div className="flex gap-2 flex-wrap">
                                {quickAmounts.map(amt => (
                                    <button
                                        key={amt}
                                        onClick={() => setAmountReceived(amt.toString())}
                                        className="px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-dark-800 text-emerald-600 dark:text-emerald-400 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-800/50 transition-colors"
                                    >
                                        {amt}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setAmountReceived(splitAmount.toString())}
                                    className="px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-dark-800 text-emerald-600 dark:text-emerald-400 font-bold hover:bg-emerald-100 dark:hover:bg-emerald-800/50 transition-colors"
                                >
                                    Exact
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Action Button */}
                    <div className="mt-8">
                        <button
                            onClick={handleConfirm}
                            disabled={!isAmountValid}
                            className={clsx(
                                "w-full py-4 rounded-xl text-lg font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl",
                                isAmountValid
                                    ? "bg-clair-dark text-white hover:bg-black dark:bg-brand dark:text-white dark:hover:bg-brand/80"
                                    : "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                            )}
                        >
                            <CheckCircle size={24} />
                            Confirmer Paiement
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
