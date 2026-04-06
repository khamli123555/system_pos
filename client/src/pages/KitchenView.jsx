import { useState, useEffect, useContext } from 'react';
import API from '../config/api';
import { ChefHat, Clock, CheckCircle, AlertCircle, Flame, Timer, Check, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import socket from '../config/socket';

const KitchenView = () => {
    const [orders, setOrders] = useState([]);
    const [station, setStation] = useState('Kitchen'); // 'Kitchen' or 'Grill'
    const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'PREPARING', 'READY'
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    
    // Bump state (local memory)
    const [bumpedItems, setBumpedItems] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('bumpedItems')) || {};
        } catch {
            return {};
        }
    });

    const isReadOnly = user?.role === 'waiter';

    // Play Alert Sound
    const playAlertSound = () => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
            gain.gain.value = 0.1;
            osc.start();
            osc.stop(ctx.currentTime + 0.2);
        } catch (e) { }
    };

    const fetchOrders = async () => {
        try {
            const endpoint = user?.role === 'waiter'
                ? `/api/orders?userId=${user.id}`
                : '/api/orders';

            const res = await API.get(endpoint);

            const activeOrders = res.data.filter(order => ['SENT_TO_KITCHEN', 'PREPARING', 'READY'].includes(order.status));
            setOrders(activeOrders);
        } catch (err) {
            console.error("KDS Fetch Error:", err);
            toast.error("Erreur de connexion KDS");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchOrders();
            
            const handleNewOrder = () => {
                playAlertSound();
                fetchOrders();
            };

            const handleOrderUpdated = () => {
                fetchOrders();
            };

            socket.on('new_order', handleNewOrder);
            socket.on('order_updated', handleOrderUpdated);

            return () => {
                socket.off('new_order', handleNewOrder);
                socket.off('order_updated', handleOrderUpdated);
            };
        }
    }, [user]);

    const updateStatus = async (orderId, newStatus) => {
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: newStatus });
            toast.success(`Commande #${orderId} : ${newStatus === 'PREPARING' ? 'En préparation' : newStatus === 'READY' ? 'Prête !' : 'Servie !'}`);
            fetchOrders();
        } catch (err) {
            toast.error('Erreur mise à jour statut');
        }
    };

    const toggleBump = (orderId, itemId) => {
        if (isReadOnly) return;
        setBumpedItems(prev => {
            const updated = {
                ...prev,
                [orderId]: {
                    ...(prev[orderId] || {}),
                    [itemId]: !(prev[orderId]?.[itemId])
                }
            };
            localStorage.setItem('bumpedItems', JSON.stringify(updated));
            return updated;
        });
    };

    const getStationIcon = () => {
        if (station === 'Grill') return <Flame className="text-orange-500" />;
        return <ChefHat className="text-emerald-500" />;
    };

    const getElapsedTime = (createdAt) => {
        const diff = new Date() - new Date(createdAt);
        const minutes = Math.floor(diff / 60000);
        return minutes;
    };

    const filteredOrders = orders.filter(o => statusFilter === 'ALL' || o.status === statusFilter);

    return (
        <div className="min-h-screen bg-clair-cream dark:bg-dark-950 text-clair-dark dark:text-gray-100 font-sans overflow-hidden transition-colors duration-300">
            {/* Sticky Header Container */}
            <div className="sticky top-0 z-20 bg-clair-cream/90 dark:bg-dark-950/90 backdrop-blur-md px-6 pt-6 pb-4 border-b border-clair-border dark:border-dark-800 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between bg-white dark:bg-dark-900 px-4 md:px-6 py-4 rounded-3xl border border-clair-border dark:border-dark-800 shadow-lg transition-colors gap-4">
                    <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
                        <div className="bg-clair-card dark:bg-dark-900/50 p-3 rounded-2xl border border-clair-border dark:border-dark-800 transition-colors">
                            {getStationIcon()}
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-orange-600 dark:text-white">Kitchen Display System</h1>
                            <p className="text-[10px] md:text-xs text-orange-600 dark:text-emerald-500 font-bold uppercase tracking-widest flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-orange-500 dark:bg-emerald-500 animate-pulse"></span>
                                Station: {station}
                            </p>
                        </div>
                    </div>

                    <div className="flex w-full md:w-auto bg-clair-cream dark:bg-dark-950 p-1.5 rounded-2xl border border-clair-border dark:border-dark-800 transition-colors shrink-0">
                        {['Kitchen', 'Grill'].map((s) => (
                            <button
                                key={s}
                                onClick={() => setStation(s)}
                                className={`flex-1 md:flex-none px-4 md:px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${station === s
                                    ? s === 'Grill' ? 'bg-orange-500 dark:bg-orange-600 text-white shadow-lg shadow-orange-500/20' : 'bg-orange-500 dark:bg-emerald-600 text-white shadow-lg shadow-orange-500/20 dark:shadow-emerald-900/20'
                                    : 'text-gray-500 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Status Filters */}
                <div className="flex items-center gap-2 mt-4 overflow-x-auto no-scrollbar">
                    {['ALL', 'PREPARING', 'READY'].map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap min-w-max ${statusFilter === status
                                ? 'bg-clair-dark dark:bg-white text-white dark:text-dark-900 shadow-md'
                                : 'bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-800'
                                }`}
                        >
                            {status === 'ALL' ? 'Tout' : status === 'PREPARING' ? 'En Prép.' : 'Prêt'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-6">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-80 bg-white dark:bg-emerald-900/10 rounded-3xl border border-clair-border dark:border-transparent" />)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                        {filteredOrders.length === 0 ? (
                            <div className="col-span-full h-[60vh] flex flex-col items-center justify-center text-orange-200 dark:text-emerald-800/30 gap-6">
                                <div className="p-8 rounded-full bg-white dark:bg-emerald-900/5 border-2 border-clair-border dark:border-dark-800 shadow-sm">
                                    <CheckCircle size={80} className="text-orange-400 dark:text-emerald-800/50" />
                                </div>
                                <p className="text-xl font-black uppercase tracking-widest text-orange-400 dark:text-emerald-800/50">{orders.length === 0 ? 'Tout est calme' : 'Rien à afficher'}</p>
                            </div>
                        ) : (
                            filteredOrders.map(order => {
                                const stationItems = order.OrderItems.filter(item => {
                                    const printer = item.Product?.Category?.printer_location || 'Kitchen';
                                    return printer === station;
                                });

                                if (stationItems.length === 0) return null;

                                const elapsed = getElapsedTime(order.createdAt);
                                
                                let timerColorClass = 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-500'; // <10m
                                if (elapsed >= 20) {
                                    timerColorClass = 'bg-red-100 dark:bg-red-500/10 border-red-300 dark:border-red-500/30 text-red-600 dark:text-red-500 animate-pulse';
                                } else if (elapsed >= 10) {
                                    timerColorClass = 'bg-yellow-100 dark:bg-yellow-500/10 border-yellow-300 dark:border-yellow-500/30 text-yellow-600 dark:text-yellow-500';
                                }

                                // Group items by category name
                                const groupedItems = stationItems.reduce((acc, item) => {
                                    const cat = item.Product?.Category?.name || 'Autres';
                                    if (!acc[cat]) acc[cat] = [];
                                    acc[cat].push(item);
                                    return acc;
                                }, {});

                                return (
                                    <div key={order.id} className={`flex flex-col rounded-3xl overflow-hidden shadow-lg transition-all border-2 ${order.status === 'PREPARING'
                                        ? 'bg-orange-50 dark:bg-emerald-900/10 border-orange-400 dark:border-emerald-500/50 scale-[1.02]'
                                        : order.status === 'READY'
                                            ? 'bg-green-50 dark:bg-green-900/20 border-green-400 dark:border-green-500/80 scale-[1.03] shadow-green-200 dark:shadow-green-900/50'
                                            : 'bg-white dark:bg-dark-900 border-clair-border dark:border-dark-800 opacity-95 hover:opacity-100'
                                        }`}>

                                        {/* Card Header */}
                                        <div className={`p-5 flex justify-between items-start transition-colors ${order.status === 'PREPARING' ? 'bg-orange-100/50 dark:bg-emerald-900/20'
                                            : order.status === 'READY' ? 'bg-green-100/50 dark:bg-green-500/20' : 'bg-clair-card dark:bg-white/5'
                                            }`}>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-2xl font-black text-clair-dark dark:text-white">#{order.id}</span>
                                                    {order.order_type === 'takeaway' && (
                                                        <span className="bg-orange-100 dark:bg-accent-500/20 text-orange-600 dark:text-accent-500 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                                                            Emporter
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                                    {order.table_number === 'Emporter' ? 'Client' : `Table ${order.table_number}`}
                                                </p>
                                                {order.waiterNote && (
                                                    <p className="text-xs font-bold text-orange-500 uppercase tracking-widest mt-1">
                                                        Note: {order.waiterNote}
                                                    </p>
                                                )}
                                            </div>

                                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${timerColorClass}`}>
                                                <Timer size={14} />
                                                <span className="text-sm font-black">{elapsed}m</span>
                                            </div>
                                        </div>

                                        {/* Items List Grouped by Category */}
                                        <div className="flex-1 p-5 overflow-y-auto space-y-4">
                                            {Object.entries(groupedItems).map(([categoryName, items]) => (
                                                <div key={categoryName} className="mb-4">
                                                    <h4 className="text-[10px] font-black uppercase text-brand border-b border-brand/20 pb-1 mb-2 tracking-widest">{categoryName}</h4>
                                                    <div className="space-y-3">
                                                        {items.map((item, idx) => {
                                                            const isBumped = bumpedItems[order.id]?.[item.id];
                                                            return (
                                                                <div 
                                                                    key={item.id || idx} 
                                                                    onClick={() => toggleBump(order.id, item.id)}
                                                                    className={`flex gap-4 items-start cursor-pointer transition-all p-2 -mx-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 ${isBumped ? 'opacity-40 grayscale' : ''}`}
                                                                >
                                                                    <div className={`flex-shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center font-black text-sm ${isBumped ? 'bg-gray-200 border-gray-300 text-gray-500' : 'bg-clair-cream dark:bg-dark-900 border-clair-border dark:border-dark-800 text-clair-dark dark:text-white'}`}>
                                                                        {item.quantity}
                                                                    </div>
                                                                    <div className="flex-1 pt-0.5">
                                                                        <p className={`font-bold text-sm uppercase tracking-tight leading-tight ${isBumped ? 'line-through text-gray-500' : 'text-clair-dark dark:text-gray-200'}`}>
                                                                            {item.Product?.name}
                                                                        </p>
                                                                        {item.modifiers && (
                                                                             <p className="text-xs font-bold text-brand mt-0.5">+ {item.modifiers}</p>
                                                                        )}
                                                                        {item.notes && (
                                                                            <div className="mt-1.5 flex items-start gap-1.5 text-orange-700 dark:text-accent-400 bg-orange-50 dark:bg-accent-500/5 p-2 rounded-lg border border-orange-200 dark:border-accent-500/10">
                                                                                <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                                                                                <p className="text-xs italic font-semibold leading-snug">{item.notes}</p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="p-4 grid grid-cols-2 gap-3 border-t border-clair-border dark:border-dark-800 bg-clair-card dark:bg-black/20 transition-colors">
                                            {order.status === 'SENT_TO_KITCHEN' ? (
                                                isReadOnly ? (
                                                    <div className="col-span-2 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 bg-white dark:bg-white/5 rounded-xl border border-clair-border dark:border-dark-800 py-3.5">
                                                        <Clock size={16} /> En Attente
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'PREPARING')}
                                                        className="col-span-2 w-full bg-emerald-500 dark:bg-emerald-600 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-500/20 dark:shadow-emerald-900/20 flex items-center justify-center gap-2"
                                                    >
                                                        <Flame size={16} /> Démarrer
                                                    </button>
                                                )
                                            ) : order.status === 'PREPARING' ? (
                                                <>
                                                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-orange-600 dark:text-emerald-500 bg-orange-50 dark:bg-emerald-500/10 rounded-xl border border-orange-200 dark:border-emerald-500/20 py-3.5">
                                                        <Flame size={14} className="animate-pulse" />
                                                        En Cours
                                                    </div>
                                                    {isReadOnly ? (
                                                        <div className="flex items-center justify-center gap-2 text-xs font-bold text-gray-500 bg-white dark:bg-white/5 rounded-xl border border-clair-border dark:border-dark-800 py-3.5">
                                                            <Eye size={16} /> Voir
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => updateStatus(order.id, 'READY')}
                                                            className="w-full bg-orange-500 dark:bg-accent-600 text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 dark:hover:bg-accent-500 transition-colors shadow-lg shadow-orange-500/20 dark:shadow-accent-900/20 flex items-center justify-center gap-2"
                                                        >
                                                            <Check size={16} /> Prêt
                                                        </button>
                                                    )}
                                                </>
                                            ) : order.status === 'READY' ? (
                                                <>
                                                    <div className="col-span-2 flex items-center justify-between gap-3 bg-green-50 dark:bg-green-500/20 border border-green-200 dark:border-green-500/30 rounded-xl p-3">
                                                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-bold uppercase text-xs animate-pulse">
                                                            <CheckCircle size={18} /> Prête à servir
                                                        </div>
                                                        {isReadOnly && (
                                                            <button
                                                                onClick={() => updateStatus(order.id, 'SERVED')}
                                                                className="bg-green-500 dark:bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-green-600 dark:hover:bg-green-500 shadow-lg shadow-green-500/20 dark:shadow-green-900/20"
                                                            >
                                                                Servir
                                                            </button>
                                                        )}
                                                    </div>
                                                </>
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default KitchenView;
