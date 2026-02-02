import { useState, useEffect } from 'react';
import axios from 'axios';
import { ChefHat, Clock, CheckCircle, AlertCircle, LayoutGrid, Flame } from 'lucide-react';

const KitchenView = () => {
    const [orders, setOrders] = useState([]);
    const [station, setStation] = useState('Kitchen'); // 'Kitchen' or 'Grill'
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders');
            // Filter pending orders only
            const pendingOrders = res.data.filter(order => order.status === 'pending'); // Stay as is, or exclude paid
            setOrders(pendingOrders);
        } catch (err) {
            console.error("KDS Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const markAsReady = async (orderId) => {
        try {
            // Ideally, we'd have a more granular status like 'ready'
            // For now, let's keep it 'pending' or move to 'completed' if we don't have a 'ready' step
            // Let's assume 'completed' for now, or just remove from this view.
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: 'completed' });
            fetchOrders();
        } catch (err) {
            alert('Error updating status');
        }
    };

    const getStationIcon = () => {
        if (station === 'Grill') return <Flame className="text-orange-500" />;
        return <ChefHat className="text-emerald-500" />;
    };

    return (
        <div className="min-h-screen bg-emerald-950 text-gray-100 p-6 font-sans">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 bg-emerald-900/30 p-4 rounded-2xl border border-emerald-800/30 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-800 p-3 rounded-xl">
                        {getStationIcon()}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-widest text-emerald-400">Kitchen Display (KDS)</h1>
                        <p className="text-xs text-emerald-600 font-bold uppercase tracking-tighter">Station: {station}</p>
                    </div>
                </div>

                <div className="flex bg-emerald-950/50 p-1 rounded-xl border border-emerald-800/20">
                    <button
                        onClick={() => setStation('Kitchen')}
                        className={`px-6 py-2 rounded-lg text-xs font-black uppercase transition-all ${station === 'Kitchen' ? 'bg-emerald-800 text-white shadow-lg' : 'text-emerald-600 hover:bg-emerald-900/30'}`}
                    >
                        Fast Food
                    </button>
                    <button
                        onClick={() => setStation('Grill')}
                        className={`px-6 py-2 rounded-lg text-xs font-black uppercase transition-all ${station === 'Grill' ? 'bg-orange-600 text-white shadow-lg' : 'text-emerald-600 hover:bg-emerald-900/30'}`}
                    >
                        Grill
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-emerald-900/20 rounded-2xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {orders.length === 0 ? (
                        <div className="col-span-full h-96 flex flex-col items-center justify-center text-emerald-800 gap-4 uppercase font-black tracking-widest">
                            <CheckCircle size={80} className="opacity-20 translate-y-2" />
                            <p className="opacity-40">Aucune commande en attente</p>
                        </div>
                    ) : (
                        orders.map(order => {
                            // Filter items belonging to this station
                            const stationItems = order.OrderItems.filter(item => {
                                const printer = item.Product?.Category?.printer_location || 'Kitchen';
                                return printer === station;
                            });

                            if (stationItems.length === 0) return null;

                            return (
                                <div key={order.id} className="bg-emerald-900/20 border border-emerald-800/40 rounded-2xl flex flex-col shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 opacity-50 group-hover:opacity-100 transition-opacity" />

                                    {/* Order Header */}
                                    <div className="p-4 border-b border-emerald-800/20 bg-emerald-900/10 flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-black text-gray-100 italic">#{order.id}</h3>
                                            <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Table {order.table_number}</p>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                                                <Clock size={12} />
                                                <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-800/50 text-emerald-400 mt-1">{order.order_type}</span>
                                        </div>
                                    </div>

                                    {/* Order Items */}
                                    <div className="flex-1 p-4 space-y-4">
                                        {stationItems.map((item, idx) => (
                                            <div key={idx} className="flex gap-3">
                                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-800/30 flex items-center justify-center font-black text-orange-500 text-sm">
                                                    {item.quantity}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-sm text-gray-200 uppercase tracking-tight">{item.Product?.name}</p>
                                                    {item.notes && (
                                                        <div className="mt-1 flex items-center gap-1 text-orange-400">
                                                            <AlertCircle size={10} />
                                                            <p className="text-[10px] italic font-bold leading-none">{item.notes}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Order Actions */}
                                    <div className="p-4 bg-emerald-900/10 border-t border-emerald-800/20">
                                        <button
                                            onClick={() => markAsReady(order.id)}
                                            className="w-full bg-emerald-100 text-emerald-900 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all transform active:scale-95 shadow-lg border border-white/20"
                                        >
                                            Marquer comme Prêt
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default KitchenView;
