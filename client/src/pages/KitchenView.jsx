import { useState, useEffect, useContext } from 'react';
import API from '../config/api';
import { ChefHat, Clock, CheckCircle, AlertCircle, Flame, Timer, Check, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';

const KitchenView = () => {
    const [orders, setOrders] = useState([]);
    const [station, setStation] = useState('Kitchen'); // 'Kitchen' or 'Grill'
    const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'PREPARING', 'READY'
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    const isReadOnly = user?.role === 'waiter';

    const fetchOrders = async () => {
        try {
            // If user is a waiter, filter by their ID so they only see their orders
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
            const interval = setInterval(fetchOrders, 10000);
            return () => clearInterval(interval);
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
        <div className="min-h-screen bg-moroccan-watermark dark:bg-slate-950 text-slate-800 dark:text-gray-100 font-sans overflow-hidden relative transition-colors duration-300">
            {/* Top Zellij Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-3 bg-zellij z-30"></div>

            {/* Sticky Header Container */}
            <div className="sticky top-0 z-20 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-6 pt-8 pb-4 border-b-2 border-slate-200 dark:border-slate-850 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between bg-white dark:bg-slate-900 px-6 py-5 rounded-[2rem] border-2 border-slate-200 dark:border-slate-800 shadow-lg transition-colors gap-4">
                    <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto">
                        <div className="bg-slate-50 dark:bg-slate-950/50 p-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 transition-colors">
                            {getStationIcon()}
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-serif font-black uppercase tracking-widest text-[#005CA9] dark:text-white">Système d'Affichage Cuisine (KDS)</h1>
                            <p className="text-[10px] md:text-xs text-[#007A53] dark:text-[#007A53] font-bold uppercase tracking-widest flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-[#005CA9] animate-pulse"></span>
                                Station : {station === 'Kitchen' ? 'Cuisine' : 'Grill'}
                            </p>
                        </div>
                    </div>

                    <div className="flex w-full md:w-auto bg-slate-50 dark:bg-slate-950 p-1.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 transition-colors shrink-0">
                        {[
                            { id: 'Kitchen', label: 'Cuisine' },
                            { id: 'Grill', label: 'Grill' }
                        ].map((s) => (
                            <button
                                key={s.id}
                                onClick={() => setStation(s.id)}
                                className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${station === s.id
                                    ? 'bg-[#005CA9] text-white shadow-md'
                                    : 'text-slate-655 dark:text-gray-400 hover:text-[#005CA9] dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                                    }`}
                            >
                                {s.label}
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
                            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap min-w-max border-2 ${statusFilter === status
                                ? 'bg-[#005CA9] border-[#005CA9] text-white shadow-md'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-655 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                        >
                            {status === 'ALL' ? 'Tout' : status === 'PREPARING' ? 'En Prép.' : 'Prêt'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-6 h-[calc(100vh-180px)] overflow-y-auto">
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-80 bg-white dark:bg-emerald-900/10 rounded-[2rem] border-2 border-clair-border dark:border-transparent" />)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                        {filteredOrders.length === 0 ? (
                            <div className="col-span-full h-[50vh] flex flex-col items-center justify-center text-amber-900/30 dark:text-emerald-800/30 gap-6">
                                <div className="p-8 rounded-full bg-white dark:bg-emerald-900/5 border-2 border-clair-border dark:border-dark-800 shadow-sm">
                                    <CheckCircle size={80} className="text-primary-500/40" />
                                </div>
                                <p className="text-sm font-black uppercase tracking-widest text-amber-900/60 dark:text-emerald-800/50">{orders.length === 0 ? 'Tout est calme' : 'Rien à afficher'}</p>
                            </div>
                        ) : (
                            filteredOrders.map(order => {
                                const stationItems = order.OrderItems.filter(item => {
                                    const printer = item.Product?.Category?.printer_location || 'Kitchen';
                                    return printer === station;
                                });

                                if (stationItems.length === 0) return null;

                                const elapsed = getElapsedTime(order.createdAt);
                                const isLate = elapsed > 15; // 15 mins late

                                return (
                                    <div key={order.id} className={`flex flex-col rounded-[2rem] overflow-hidden shadow-lg transition-all border-2 ${order.status === 'PREPARING'
                                        ? 'bg-[#FCFAF6] dark:bg-emerald-900/10 border-primary-500 dark:border-emerald-500 shadow-xl scale-[1.02]'
                                        : order.status === 'READY'
                                            ? 'bg-white dark:bg-green-900/20 border-accent-500 dark:border-accent-500 shadow-xl scale-[1.02]'
                                            : 'bg-white dark:bg-dark-900 border-clair-border dark:border-dark-800 opacity-95 hover:opacity-100'
                                        }`}>

                                        {/* Card Header */}
                                        <div className={`p-5 flex justify-between items-start border-b-2 border-clair-border dark:border-dark-800 transition-colors ${order.status === 'PREPARING' ? 'bg-primary-50/40 dark:bg-primary-950/20'
                                            : order.status === 'READY' ? 'bg-accent-50/40 dark:bg-accent-950/20' : 'bg-clair-cream dark:bg-white/5'
                                            }`}>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-2xl font-serif font-black text-primary-500 dark:text-white">#{order.id}</span>
                                                    {order.order_type === 'takeaway' && (
                                                        <span className="bg-accent-50 dark:bg-accent-950/40 text-accent-500 border border-accent-200/50 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                            Emporter
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[10px] font-black text-amber-900/60 dark:text-gray-400 uppercase tracking-widest">
                                                    {order.table_number === 'Emporter' ? 'Client' : `Table ${order.table_number}`}
                                                </p>
                                            </div>

                                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 ${isLate
                                                ? 'bg-accent-50 dark:bg-accent-950/40 border-accent-200/50 text-accent-500'
                                                : 'bg-primary-50 dark:bg-primary-950/40 border-primary-200/50 text-primary-500'
                                                }`}>
                                                <Timer size={14} />
                                                <span className="text-sm font-black">{elapsed}m</span>
                                            </div>
                                        </div>

                                        {/* Items List */}
                                        <div className="flex-1 p-5 space-y-4">
                                            {stationItems.map((item, idx) => (
                                                <div key={idx} className="flex gap-4 items-start">
                                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-50 dark:bg-dark-900 border-2 border-clair-border dark:border-dark-800 flex items-center justify-center font-black text-primary-500 dark:text-white text-xs">
                                                        {item.quantity}
                                                    </div>
                                                    <div className="flex-1 pt-0.5">
                                                        <p className="font-black text-sm text-clair-dark dark:text-gray-200 uppercase tracking-tight leading-tight">{item.Product?.name}</p>
                                                        {item.notes && (
                                                            <div className="mt-1.5 flex items-start gap-1.5 text-accent-500 dark:text-accent-400 bg-accent-50 dark:bg-accent-500/5 p-2 rounded-xl border border-clair-border dark:border-accent-500/10">
                                                                <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                                                                <p className="text-xs italic font-semibold leading-snug">{item.notes}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="p-4 grid grid-cols-2 gap-3 border-t-2 border-clair-border dark:border-dark-800 bg-[#FAF6F0] dark:bg-black/20 transition-colors">
                                            {order.status === 'SENT_TO_KITCHEN' ? (
                                                isReadOnly ? (
                                                    <div className="col-span-2 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 bg-white dark:bg-white/5 rounded-xl border border-clair-border dark:border-dark-800 py-3.5">
                                                        <Clock size={16} /> En Attente
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => updateStatus(order.id, 'PREPARING')}
                                                        className="col-span-2 w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2"
                                                    >
                                                        <Flame size={16} /> Démarrer
                                                    </button>
                                                )
                                            ) : order.status === 'PREPARING' ? (
                                                <>
                                                    <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary-500 bg-primary-50 dark:bg-primary-500/10 rounded-full border border-primary-200/50 py-3">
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
                                                            className="w-full bg-accent-500 hover:bg-accent-600 text-white py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2"
                                                        >
                                                            <Check size={16} /> Prêt
                                                        </button>
                                                    )}
                                                </>
                                            ) : order.status === 'READY' ? (
                                                <>
                                                    <div className="col-span-2 flex items-center justify-between gap-3 bg-primary-50 dark:bg-primary-500/10 border border-primary-200/50 rounded-xl p-3">
                                                        <div className="flex items-center gap-2 text-primary-500 dark:text-emerald-400 font-black uppercase text-[10px] tracking-widest animate-pulse">
                                                            <CheckCircle size={18} /> Prête à servir
                                                        </div>
                                                        {isReadOnly && (
                                                            <button
                                                                onClick={() => updateStatus(order.id, 'SERVED')}
                                                                className="bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-md"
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
