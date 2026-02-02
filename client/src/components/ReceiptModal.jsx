import React from 'react';
import { X, Printer, Download } from 'lucide-react';

const ReceiptModal = ({ isOpen, onClose, order, cart, tableNumber, autoPrint, paymentMethod }) => {
    if (!isOpen) return null;

    React.useEffect(() => {
        if (isOpen && autoPrint) {
            setTimeout(() => {
                window.print();
                onClose();
            }, 500);
        }
    }, [isOpen, autoPrint, onClose]);

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1; // 10% VAT
    const total = subtotal + tax;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:p-0 print:bg-white">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
                {/* Header - Hidden on print */}
                <div className="flex items-center justify-between p-4 border-b bg-gray-50 print:hidden">
                    <h3 className="text-lg font-bold text-gray-800">Invoice / Reçu</h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Receipt Content */}
                <div className="p-8 print:p-4 text-gray-800 font-mono text-sm leading-relaxed" id="receipt-content">
                    <div className="text-center mb-6">
                        <h1 className="text-2xl font-bold uppercase tracking-wider text-green-800">RESTAURANT RESTRO</h1>
                        <p className="text-xs text-gray-500 mt-1">123 Rue de la Gastronomie, Casablanca</p>
                        <p className="text-xs text-gray-500">Tél: +212 5 22 00 00 00</p>
                        <div className="mt-4 border-y border-dashed py-2">
                            <p className="uppercase font-bold">Reçu Client</p>
                            <p>Date: {new Date().toLocaleString()}</p>
                            <p>Table: {tableNumber || 'Takeaway'}</p>
                            <p>Order ID: #ORD-{Math.floor(1000 + Math.random() * 9000)}</p>
                        </div>
                    </div>

                    <div className="space-y-3 mb-6">
                        <div className="flex justify-between font-bold border-b pb-1 text-xs uppercase text-gray-500">
                            <span>Description</span>
                            <div className="flex space-x-8">
                                <span>Qty</span>
                                <span>Total</span>
                            </div>
                        </div>
                        {cart.map((item, index) => (
                            <div key={index} className="flex justify-between items-start">
                                <div className="flex-1 pr-4">
                                    <p className="font-bold uppercase tracking-tight">{item.name}</p>
                                    <p className="text-[10px] text-gray-500">Unit: {parseFloat(item.price).toFixed(2)} MAD</p>
                                </div>
                                <div className="flex space-x-8 tabular-nums">
                                    <span>{item.quantity}</span>
                                    <span className="font-bold">{(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-dashed pt-4 space-y-1 text-right">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Subtotal:</span>
                            <span className="tabular-nums">{subtotal.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">TVA (10%):</span>
                            <span className="tabular-nums">{tax.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                            <span className="text-green-800">TOTAL:</span>
                            <span className="text-green-800 tabular-nums">{total.toFixed(2)} MAD</span>
                        </div>
                    </div>

                    <div className="mt-8 text-center text-[10px] text-gray-500 border-t pt-4">
                        <p className="font-bold text-gray-700 uppercase mb-1">Mode de Paiement: {paymentMethod || 'Espèces'}</p>
                        <p>Merci de votre visite!</p>
                        <p>Suivez-nous sur Instagram @RestroMaroc</p>
                    </div>
                </div>

                {/* Footer Actions - Hidden on print */}
                <div className="flex gap-3 p-4 bg-gray-50 border-t print:hidden">
                    <button
                        onClick={handlePrint}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white py-3 rounded-xl font-bold transition-all transform active:scale-95"
                    >
                        <Printer size={18} />
                        Print Reçu
                    </button>
                    <button
                        onClick={onClose}
                        className="flex-1 flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-xl font-bold transition-all"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReceiptModal;
