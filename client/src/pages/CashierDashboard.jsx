import { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, Users, CreditCard, ChevronRight, Search, Clock, Table as TableIcon, Filter, GitMerge, Scissors, Edit3 } from 'lucide-react';
import ReceiptModal from '../components/ReceiptModal';

const CashierDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);
    const [autoPrint, setAutoPrint] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');

    const handleDirectCheckout = async (order, method = 'cash') => {
        try {
            // Update order status to 'paid' and set payment method
            await axios.put(`http://localhost:5000/api/orders/${order.id}/status`, {
                status: 'paid',
                payment_method: method
            });

            // Trigger receipt generation with auto-print
            setSelectedOrder(order);
            setPaymentMethod(method);
            setAutoPrint(true);
            setShowReceipt(true);

            // Re-fetch to update the dashboard (table is now closed/paid)
            fetchOrders();
        } catch (err) {
            console.error(err);
            alert('Erreur lors du checkout direct');
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders');
            // Show all non-cancelled, non-completed (unless very recent)
            const activeOrders = res.data.filter(order => !['cancelled', 'completed', 'paid'].includes(order.status));
            setOrders(activeOrders);
        } catch (err) {
            console.error("Cashier Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // Refresh every 10s
        return () => clearInterval(interval);
    }, []);

    const handleProcessPayment = async (orderId) => {
        try {
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: 'completed' });
            fetchOrders();
            alert('Paiement validé ! Table fermée.');
        } catch (err) {
            alert('Erreur lors du paiement');
        }
    };

    const handleSplit = async (orderId, itemIds) => {
        try {
            await axios.post('http://localhost:5000/api/orders/split', { orderId, itemIds });
            fetchOrders();
            alert('Commande divisée avec succès !');
        } catch (err) {
            alert('Erreur lors du split');
        }
    };

    const handleMerge = async (sourceOrderId, targetOrderId) => {
        try {
            await axios.post('http://localhost:5000/api/orders/merge', { sourceOrderId, targetOrderId });
            fetchOrders();
            alert('Commandes fusionnées !');
        } catch (err) {
            alert('Erreur lors de la fusion');
        }
    };

    const handleShowReceipt = (order) => {
        setSelectedOrder(order);
        setShowReceipt(true);
    };

    return (
        <div className="min-h-screen bg-emerald-950 text-gray-100 p-6 font-sans">
            <div className="flex items-center justify-between mb-8 bg-emerald-900/30 p-4 rounded-2xl border border-emerald-800/30 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="bg-orange-500 p-3 rounded-xl shadow-lg shadow-orange-500/20">
                        <LayoutDashboard className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-widest text-orange-400">Cashier Overwatch</h1>
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-tighter">Gestion des Tables Ouvertes</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-emerald-950/50 px-4 py-2 rounded-xl border border-emerald-800/20">
                        <Filter size={14} className="text-emerald-500" />
                        <span className="text-xs font-bold uppercase">Tous les types</span>
                    </div>
                    <button
                        onClick={fetchOrders}
                        className="bg-emerald-800 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all"
                    >
                        Actualiser
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-emerald-900/20 rounded-2xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {orders.length === 0 ? (
                        <div className="col-span-full h-96 flex flex-col items-center justify-center text-emerald-800 gap-4 uppercase font-black tracking-widest">
                            <TableIcon size={80} className="opacity-20" />
                            <p className="opacity-40">Toutes les tables sont libres</p>
                        </div>
                    ) : (
                        orders.map(order => (
                            <div key={order.id} className="bg-emerald-900/20 border border-emerald-800/40 rounded-2xl flex flex-col shadow-xl transition-all hover:bg-emerald-900/30 hover:border-orange-500/30 group">
                                <div className="p-4 flex justify-between items-start border-b border-emerald-800/20">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg font-black text-white italic">#{order.id}</span>
                                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${order.status === 'pending' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                                {order.status}
                                            </span>
                                        </div>
                                        <h3 className="text-sm font-black text-orange-400 uppercase tracking-tighter mt-1">Table {order.table_number}</h3>
                                    </div>
                                    <div className="flex flex-col items-end text-[10px] font-bold text-emerald-600">
                                        <div className="flex items-center gap-1">
                                            <Clock size={12} />
                                            <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <span className="mt-1 uppercase">{order.order_type}</span>
                                    </div>
                                </div>

                                <div className="p-4 flex-1">
                                    <div className="space-y-1 mb-4">
                                        {order.OrderItems.slice(0, 3).map((item, idx) => (
                                            <div key={idx} className="flex justify-between text-[11px] text-gray-400 font-medium">
                                                <span>{item.quantity}x {item.Product?.name || 'Item'}</span>
                                                <span className="text-gray-300">{(item.price_at_time * item.quantity).toFixed(0)} MAD</span>
                                            </div>
                                        ))}
                                        {order.OrderItems.length > 3 && (
                                            <p className="text-[9px] text-emerald-600 italic font-bold">+{order.OrderItems.length - 3} autres articles...</p>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-end border-t border-emerald-800/20 pt-4 mt-auto">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] uppercase font-bold text-emerald-600">Total à payer</span>
                                            <span className="text-xl font-black text-white italic">{parseFloat(order.total_amount).toFixed(0)} <span className="text-xs">MAD</span></span>
                                        </div>
                                        <button
                                            onClick={() => handleShowReceipt(order)}
                                            className="p-2 rounded-xl bg-emerald-800/50 text-emerald-400 hover:bg-emerald-800 hover:text-white transition-all"
                                        >
                                            < ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-3 bg-emerald-950/40 grid grid-cols-2 gap-2 rounded-b-2xl">
                                    <button
                                        onClick={() => window.location.href = `/pos?edit=${order.id}`}
                                        className="flex items-center justify-center gap-1.5 bg-emerald-800/40 hover:bg-emerald-800 text-emerald-200 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                                    >
                                        <Edit3 size={12} /> Modifier
                                    </button>
                                    <button
                                        onClick={() => handleShowReceipt(order)}
                                        className="bg-emerald-800/40 hover:bg-emerald-800 text-emerald-200 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                                    >
                                        Facture
                                    </button>
                                    <button
                                        onClick={() => {
                                            const qty = prompt("Quantité à splitter ? (ex: 1)");
                                            if (qty && order.OrderItems.length > 0) {
                                                handleSplit(order.id, [{ id: order.OrderItems[0].id, quantity: parseInt(qty) }]);
                                            }
                                        }}
                                        className="flex items-center justify-center gap-1.5 bg-emerald-800/40 hover:bg-emerald-800 text-emerald-200 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                                    >
                                        <Scissors size={12} /> Split
                                    </button>
                                    <button
                                        onClick={() => handleDirectCheckout(order, 'cash')}
                                        className="flex items-center justify-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-orange-600/20 col-span-1"
                                    >
                                        <CreditCard size={12} /> Facture & Payer
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Receipt Modal Integration */}
            {selectedOrder && (
                <ReceiptModal
                    isOpen={showReceipt}
                    onClose={() => {
                        setShowReceipt(false);
                        setAutoPrint(false);
                        setSelectedOrder(null);
                    }}
                    cart={selectedOrder.OrderItems.map(item => ({
                        name: item.Product?.name || 'Item',
                        price: item.price_at_time,
                        quantity: item.quantity
                    }))}
                    tableNumber={selectedOrder.table_number}
                    autoPrint={autoPrint}
                    paymentMethod={paymentMethod === 'cash' ? 'Espèces' : 'Carte'}
                />
            )}
        </div>
    );
};

export default CashierDashboard;
