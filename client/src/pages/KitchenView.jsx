import { useState, useEffect, useContext } from 'react';
import API from '../config/api';
import { ChefHat, Clock, CheckCircle, AlertCircle, Flame, Timer, Check, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import socket from '../config/socket';

const KitchenView = () => {
    const [orders, setOrders] = useState([]);
    const [station, setStation] = useState('Kitchen');
    const [statusFilter, setStatusFilter] = useState('ALL');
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
            const activeOrders = res.data.filter(order =>
                ['SENT_TO_KITCHEN', 'PREPARING', 'READY'].includes(order.status)
            );
            setOrders(activeOrders);
        } catch (err) {
            console.error('KDS Fetch Error:', err);
            toast.error('Erreur de connexion KDS');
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
            toast.success(
                `Commande #${orderId} : ${
                    newStatus === 'PREPARING' ? 'En préparation' : newStatus === 'READY' ? 'Prête !' : 'Servie !'
                }`
            );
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
        if (station === 'Grill') return <Flame size={20} className="text-amber-500" />;
        return <ChefHat size={20} className="text-emerald-500" />;
    };

    const getElapsedTime = (createdAt) => {
        const diff = new Date() - new Date(createdAt);
        return Math.floor(diff / 60000);
    };

    const filteredOrders = orders.filter(o => statusFilter === 'ALL' || o.status === statusFilter);

    return (
        <div className="min-h-screen bg-[#F7F5F0] dark:bg-[#0B0C0E] text-[#141413] dark:text-[#F4F3EF] font-sans overflow-hidden relative transition-colors duration-300">
            {/* Subtle Zellij Top Accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-zellij z-30 opacity-90" />

            {/* Sticky Header */}
            <div className="sticky top-0 z-20 bg-[#F7F5F0]/85 dark:bg-[#0B0C0E]/85 backdrop-blur-xl px-6 pt-5 pb-4 border-b border-black/[0.06] dark:border-white/[0.07]">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="h-11 w-11 rounded-2xl bg-white dark:bg-[#14161B] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center shadow-sm">
                            {getStationIcon()}
                        </div>
                        <div>
                            <h1 className="font-serif text-2xl font-bold tracking-tight text-[#141413] dark:text-white">
                                Cuisine &amp; KDS
                            </h1>
                            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                Station active : <span className="text-[#141413] dark:text-white font-semibold">{station === 'Kitchen' ? 'Cuisine' : 'Grill'}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        {/* Station Switcher */}
                        <div className="flex bg-black/[0.04] dark:bg-white/[0.04] p-1 rounded-xl border border-black/[0.06] dark:border-white/[0.06]">
                            {[
                                { id: 'Kitchen', label: 'Cuisine' },
                                { id: 'Grill', label: 'Grill' }
                            ].map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setStation(s.id)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                                        station === s.id
                                            ? 'bg-white dark:bg-[#1C1F26] text-[#141413] dark:text-white shadow-sm'
                                            : 'text-zinc-500 dark:text-zinc-400 hover:text-[#141413] dark:hover:text-white'
                                    }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        {/* Status Filter Pills */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                            {['ALL', 'PREPARING', 'READY'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap border ${
                                        statusFilter === status
                                            ? 'bg-[#141413] dark:bg-amber-500 text-white dark:text-[#0B0C0E] border-transparent shadow-sm'
                                            : 'bg-white dark:bg-[#14161B] border-black/[0.08] dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-[#141413] dark:hover:text-white'
                                    }`}
                                >
                                    {status === 'ALL' ? 'Tout' : status === 'PREPARING' ? 'En Prép.' : 'Prêt'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Orders Grid */}
            <div className="p-6 h-[calc(100vh-120px)] overflow-y-auto">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-pulse">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-72 bg-white/60 dark:bg-[#14161B]/60 rounded-2xl border border-black/[0.06] dark:border-white/[0.06]" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-20">
                        {filteredOrders.length === 0 ? (
                            <div className="col-span-full h-[55vh] flex flex-col items-center justify-center text-zinc-400 gap-4">
                                <div className="p-6 rounded-3xl bg-white dark:bg-[#14161B] border border-black/[0.06] dark:border-white/[0.06] shadow-sm">
                                    <CheckCircle size={48} className="text-emerald-500/60" />
                                </div>
                                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                                    {orders.length === 0 ? 'Aucune commande en attente — Tout est calme' : 'Aucune commande pour ce filtre'}
                                </p>
                            </div>
                        ) : (
                            filteredOrders.map(order => {
                                const stationItems = order.OrderItems.filter(item => {
                                    const printer = item.Product?.Category?.printer_location || 'Kitchen';
                                    return printer === station;
                                });

                                if (stationItems.length === 0) return null;

                                const elapsed = getElapsedTime(order.createdAt);
<<<<<<< HEAD
                                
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
=======
                                const isLate = elapsed > 15;

                                const statusAccent =
                                    order.status === 'PREPARING'
                                        ? 'border-amber-500/50 dark:border-amber-500/40'
                                        : order.status === 'READY'
                                            ? 'border-emerald-500/60 dark:border-emerald-500/50'
                                            : 'border-black/[0.08] dark:border-white/[0.08]';
>>>>>>> fec5016

                                return (
                                    <div
                                        key={order.id}
                                        className={`flex flex-col rounded-2xl bg-white dark:bg-[#14161B] border ${statusAccent} shadow-sm hover:shadow-md transition-all overflow-hidden`}
                                    >
                                        {/* Card Header */}
                                        <div className="px-5 py-4 flex justify-between items-start border-b border-black/[0.06] dark:border-white/[0.06]">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-bold tabular-nums text-[#141413] dark:text-white">
                                                        #{order.id}
                                                    </span>
                                                    {order.order_type === 'takeaway' && (
                                                        <span className="bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                            Emporter
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                                                    {order.table_number === 'Emporter' ? 'Client Emporter' : `Table ${order.table_number}`}
                                                </p>
                                                {order.waiterNote && (
                                                    <p className="text-xs font-bold text-orange-500 uppercase tracking-widest mt-1">
                                                        Note: {order.waiterNote}
                                                    </p>
                                                )}
                                            </div>

<<<<<<< HEAD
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
=======
                                            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                                                isLate
                                                    ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                                                    : 'bg-black/[0.04] dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300'
                                            }`}>
                                                <Timer size={13} />
                                                <span>{elapsed}m</span>
                                            </div>
                                        </div>

                                        {/* Items List */}
                                        <div className="flex-1 p-5 space-y-3.5">
                                            {stationItems.map((item, idx) => (
                                                <div key={idx} className="flex gap-3 items-start">
                                                    <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs tabular-nums">
                                                        {item.quantity}×
                                                    </span>
                                                    <div className="flex-1 pt-0.5">
                                                        <p className="font-semibold text-sm text-[#141413] dark:text-white leading-snug">
                                                            {item.Product?.name}
                                                        </p>
                                                        {item.notes && (
                                                            <div className="mt-1.5 flex items-start gap-1.5 text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1.5 rounded-lg text-xs">
                                                                <AlertCircle size={13} className="mt-0.5 flex-shrink-0" />
                                                                <p className="italic leading-snug">{item.notes}</p>
                                                            </div>
                                                        )}
>>>>>>> fec5016
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Action Footer */}
                                        <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.06] bg-black/[0.015] dark:bg-white/[0.02]">
                                            {order.status === 'SENT_TO_KITCHEN' ? (
                                                isReadOnly ? (
                                                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-zinc-500 py-2.5">
                                                        <Clock size={15} /> En Attente
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'PREPARING')}
                                                        className="w-full bg-[#141413] dark:bg-amber-500 text-white dark:text-[#0B0C0E] py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                                                    >
                                                        <Flame size={15} /> Démarrer
                                                    </button>
                                                )
                                            ) : order.status === 'PREPARING' ? (
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 rounded-xl py-2.5">
                                                        <Flame size={14} className="animate-pulse" />
                                                        En Cours
                                                    </div>
                                                    {isReadOnly ? (
                                                        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-500 bg-black/[0.04] dark:bg-white/[0.05] rounded-xl py-2.5">
                                                            <Eye size={14} /> Suivi
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => updateStatus(order.id, 'READY')}
                                                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                                                        >
                                                            <Check size={15} /> Prêt
                                                        </button>
                                                    )}
                                                </div>
                                            ) : order.status === 'READY' ? (
                                                <div className="flex items-center justify-between gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5">
                                                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                                                        <CheckCircle size={16} /> Prête à servir
                                                    </div>
                                                    {isReadOnly && (
                                                        <button
                                                            onClick={() => updateStatus(order.id, 'SERVED')}
                                                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                                                        >
                                                            Servir
                                                        </button>
                                                    )}
                                                </div>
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
