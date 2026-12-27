import { useState, useEffect } from 'react';
import API from '../config/api';
import {
    LayoutDashboard, DollarSign, Clock, CreditCard, Power,
    Search, Table as TableIcon, CheckCircle2, RotateCcw,
    Banknote, RefreshCw, Receipt, Calendar, X, Printer
} from 'lucide-react';
import ReceiptModal from '../components/ReceiptModal';
import OrderDetailsModal from '../components/OrderDetailsModal';
import toast from 'react-hot-toast';

const CashierDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showReceipt, setShowReceipt] = useState(false);
    const [autoPrint, setAutoPrint] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');

    // === Session State ===
    const [session, setSession] = useState(null);
    const [loadingSession, setLoadingSession] = useState(true);
    const [startingCash, setStartingCash] = useState('');
    const [closingCash, setClosingCash] = useState('');

    // === UI State ===
    const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'paid', 'refunded'
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [showOrderModal, setShowOrderModal] = useState(false);

    const fetchSession = async () => {
        try {
            const res = await API.get('/api/cashier-sessions/current');
            setSession(res.data.session);
        } catch (err) {
            setSession(null);
        } finally {
            setLoadingSession(false);
        }
    };

    const handleOpenSession = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/api/cashier-sessions/open', {
                startingCash: parseFloat(startingCash) || 0
            });
            setSession(res.data.session);
            fetchOrders();
            toast.success('Session ouverte avec succès');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur ouverture de caisse');
        }
    };

    const handleCloseSession = async () => {
        if (!window.confirm('Voulez-vous vraiment fermer la caisse ?')) return;

        const expected = parseFloat(session.startingCash) + parseFloat(session.cashSales);
        const actual = prompt(`Entrez le montant final en caisse (Attendu: ${expected.toFixed(2)} MAD):`, expected);
        if (actual === null) return;

        try {
            await API.post('/api/cashier-sessions/close', {
                actualClosingCash: parseFloat(actual) || 0
            });
            setSession(null);
            setOrders([]);
            setClosingCash('');
            toast.success('Session de caisse fermée');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur fermeture de caisse');
        }
    };

    const fetchOrders = async () => {
        if (!session) {
            setLoading(false);
            return;
        }
        try {
            // In a real app, you might only fetch today's orders
            const res = await API.get('/api/orders');
            setOrders(res.data);

            // Notifications for new payment requests
            const requestedOrders = res.data.filter(o => o.status === 'READY_FOR_PAYMENT');
            const notifiedKey = 'notified_payments';
            const notified = JSON.parse(sessionStorage.getItem(notifiedKey) || '[]');

            let shouldPlaySound = false;
            requestedOrders.forEach(order => {
                if (!notified.includes(order.id)) {
                    toast(`💳 Demande de paiement: Table ${order.table_number || 'Emporter'}`, {
                        icon: '🔔',
                        duration: 5000,
                        style: { background: '#ef4444', color: '#fff', fontWeight: 'bold' }
                    });
                    notified.push(order.id);
                    shouldPlaySound = true;
                }
            });
            sessionStorage.setItem(notifiedKey, JSON.stringify(notified));

            if (shouldPlaySound) {
                try {
                    const audio = new window.AudioContext();
                    const osc = audio.createOscillator();
                    osc.connect(audio.destination);
                    osc.frequency.setValueAtTime(400, audio.currentTime); // Cashier alert pitch
                    osc.start();
                    osc.stop(audio.currentTime + 0.3);
                } catch (e) { }
            }

        } catch (err) {
            console.error("Cashier Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSession();
    }, []);

    useEffect(() => {
        if (session) {
            fetchOrders();
            const interval = setInterval(() => {
                fetchOrders();
                fetchSession(); // Keep totals fresh
            }, 10000);
            return () => clearInterval(interval);
        }
    }, [session]);

    // Actions
    const handlePayOrder = async (order, method, amountGiven) => {
        try {
            await API.post(`/api/payments`, {
                order_id: order.id,
                method: method,
                amount: order.total_amount
            });

            // Trigger receipt generation
            setSelectedOrder({ ...order, status: 'PAID' }); // Optimistic update for modal
            setPaymentMethod(method);
            setAutoPrint(true);
            setShowOrderModal(false);
            setShowReceipt(true);

            toast.success('Paiement validé avec succès');

            fetchOrders();
            fetchSession();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors du paiement');
        }
    };

    const handleRefundOrder = async (order) => {
        try {
            // Assuming you have an endpoint for refunds, or just an update status endpoint.
            // Using existing order status endpoint for simplicity 
            await API.put(`/api/orders/${order.id}/status`, {
                status: 'REFUNDED'
            });

            // Should also create a negative payment or update payment status in a real system
            // We'll trust the update for now conceptually
            toast.success('Commande remboursée');
            setShowOrderModal(false);

            fetchOrders();
            fetchSession();
        } catch (err) {
            toast.error('Erreur lors du remboursement');
        }
    };

    // Derived Data
    const filteredOrders = orders.filter(order => {
        // Filter by tab
        const isPending = ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'READY_FOR_PAYMENT'].includes(order.status);
        const isPaid = order.status === 'PAID' || order.status === 'paid';
        const isRefunded = order.status === 'REFUNDED';

        let matchesTab = false;
        if (activeTab === 'pending' && isPending) matchesTab = true;
        if (activeTab === 'paid' && isPaid) matchesTab = true;
        if (activeTab === 'refunded' && isRefunded) matchesTab = true;

        // Filter by search
        const matchesSearch =
            order.id.toString().includes(searchQuery) ||
            (order.table_number && order.table_number.toString().includes(searchQuery.toLowerCase()));

        // Filter by date
        let matchesDate = true;
        if (filterDate) {
            const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
            matchesDate = orderDate === filterDate;
        }

        return matchesTab && matchesSearch && matchesDate;
    });

    const pendingCount = orders.filter(o => ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'READY_FOR_PAYMENT'].includes(o.status)).length;

    // Time open
    const sessionDuration = session ? (() => {
        const diffMs = new Date() - new Date(session.startTime);
        const diffHrs = Math.floor(diffMs / 3600000);
        const diffMins = Math.floor((diffMs % 3600000) / 60000);
        return `${diffHrs}h ${diffMins}m`;
    })() : '0h 0m';

    // Render functions
    const renderStatCard = (title, value, icon, isAccent = false) => (
        <div className={`flex flex-col p-3 md:p-4 rounded-2xl border-2 transition-all hover:-translate-y-0.5 duration-300 ${isAccent
            ? 'bg-white dark:bg-dark-900 border-accent-500 dark:border-accent-600 shadow-md'
            : 'bg-white dark:bg-dark-900 border-clair-border dark:border-dark-800'
            }`}>
            <div className="flex items-center gap-2 mb-1.5">
                <span className="p-1 rounded-md bg-[#FAF6F0] dark:bg-dark-950 border border-clair-border/50 text-primary-500">{icon}</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-amber-900/60 dark:text-gray-400">{title}</span>
            </div>
            <span className={`text-sm md:text-base font-serif font-black ${isAccent ? 'text-accent-500 dark:text-accent-400' : 'text-primary-500 dark:text-white'}`}>
                {value}
            </span>
        </div>
    );

    return (
        <div className="min-h-screen bg-moroccan-watermark dark:bg-dark-950 text-clair-dark dark:text-gray-100 font-sans relative transition-colors duration-300 flex flex-col">
            {/* Top Zellij Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-3 bg-zellij z-30"></div>

            {/* Top Navigation & Financial Bar */}
            <div className="bg-white dark:bg-dark-900 border-b-2 border-clair-border dark:border-dark-800 shadow-sm z-10 mt-3">
                <div className="px-6 py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">

                    <div className="flex items-center gap-4">
                        <div className="bg-primary-500 text-white p-3 rounded-2xl shadow-md border border-clair-border/50">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-serif font-black uppercase tracking-widest text-primary-500 dark:text-emerald-400">Cashier Terminal</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className={`w-2 h-2 rounded-full ${session ? 'bg-primary-500 animate-pulse' : 'bg-accent-500'}`}></span>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                                    {session ? 'Session Ouverte' : 'Hors Ligne'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {session && (
                        <div className="w-full lg:flex-1 mt-4 lg:mt-0 pb-2 lg:pb-0">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:flex gap-2 lg:gap-4 lg:justify-end w-full">
                                {renderStatCard('Durée', sessionDuration, <Clock size={12} className="text-blue-500" />)}
                                {renderStatCard('Fond Caisse', `${parseFloat(session.startingCash || 0).toFixed(2)} MAD`, <Banknote size={12} className="text-gray-400" />)}
                                {renderStatCard('Espèces', `${parseFloat(session.cashSales || 0).toFixed(2)} MAD`, <Banknote size={12} className="text-primary-500" />)}
                                {renderStatCard('Carte', `${parseFloat(session.cardSales || 0).toFixed(2)} MAD`, <CreditCard size={12} className="text-indigo-500" />)}
                                {renderStatCard('Rembours.', `${parseFloat(session.refundedAmount || 0).toFixed(2)} MAD`, <RotateCcw size={12} className="text-accent-500" />)}
                                {renderStatCard('Recette Tot.', `${parseFloat(session.totalSales || 0).toFixed(2)} MAD`, <DollarSign size={14} className="text-accent-500" />, true)}

                                <div className="col-span-2 md:col-span-3 lg:col-span-1 flex items-center justify-end gap-2 mt-4 lg:ml-4 lg:mt-0">
                                    <button
                                        onClick={() => { fetchOrders(); fetchSession(); }}
                                        className="p-3 bg-white hover:bg-gray-50 dark:bg-dark-800 dark:hover:bg-dark-700 text-primary-500 rounded-xl border border-clair-border transition-colors"
                                    >
                                        <RefreshCw size={18} />
                                    </button>
                                    <button
                                        onClick={handleCloseSession}
                                        className="flex items-center gap-2 bg-accent-50 hover:bg-accent-100 dark:bg-accent-950/40 text-accent-500 px-5 py-3 rounded-full text-xs font-black uppercase tracking-widest border border-accent-200/50 transition-all"
                                    >
                                        <Power size={16} /> Fermer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {
                loadingSession ? (
                    <div className="flex-1 flex justify-center items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                    </div>
                ) : !session ? (
                    // === OPEN SESSION SCREEN ===
                    <div className="flex-1 flex items-center justify-center p-6">
                        <div className="max-w-md w-full bg-white/95 dark:bg-dark-900 rounded-[2.5rem] p-8 border-2 border-clair-border dark:border-dark-800 shadow-2xl relative overflow-hidden transition-colors">
                            {/* Top Zellij Accent Line */}
                            <div className="absolute top-0 left-0 right-0 h-2 bg-zellij"></div>

                            <div className="flex justify-center mb-6 mt-4">
                                <div className="bg-primary-50 dark:bg-primary-950 p-5 rounded-full text-primary-500 border border-clair-border/50">
                                    <DollarSign size={40} />
                                </div>
                            </div>
                            <h2 className="text-center text-2xl font-serif font-black text-primary-500 dark:text-white uppercase tracking-widest mb-2 mt-4">Ouvrir la Caisse</h2>
                            <p className="text-center text-amber-900/70 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mb-8">
                                Veuillez ouvrir votre session de caisse pour commencer à encaisser les commandes.
                            </p>

                            <form onSubmit={handleOpenSession} className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-amber-900/60 dark:text-gray-400 uppercase tracking-widest mb-2">Fonds de Caisse de Départ (MAD)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500 font-serif font-black">MAD</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            required
                                            value={startingCash}
                                            onChange={(e) => setStartingCash(e.target.value)}
                                            className="w-full bg-white dark:bg-dark-950 border-2 border-clair-border dark:border-dark-800 rounded-2xl pl-16 pr-4 py-4 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-serif font-black text-lg text-primary-500 dark:text-white"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-primary-500 hover:bg-primary-600 text-white py-4 rounded-full font-black uppercase tracking-widest shadow-lg shadow-primary-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <Power size={18} /> Ouvrir la Session
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    // === MAIN DASHBOARD ===
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {/* Header/Tabs */}
                        <div className="bg-[#FDFBF7] dark:bg-dark-900 border-b-2 border-clair-border dark:border-dark-800 px-6 pt-6 pb-2 flex flex-col sm:flex-row justify-between items-end gap-4 shadow-sm z-0">
                            <div className="flex space-x-6">
                                <button
                                    onClick={() => setActiveTab('pending')}
                                    className={`pb-3 text-xs md:text-sm font-black uppercase tracking-widest transition-colors relative ${activeTab === 'pending' ? 'text-primary-500 dark:text-emerald-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                >
                                    En Attente
                                    {pendingCount > 0 && <span className="ml-2 bg-accent-500 text-white text-[9px] px-2 py-0.5 rounded-full">{pendingCount}</span>}
                                    {activeTab === 'pending' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 dark:bg-emerald-400 rounded-t-full"></div>}
                                </button>
                                <button
                                    onClick={() => setActiveTab('paid')}
                                    className={`pb-3 text-xs md:text-sm font-black uppercase tracking-widest transition-colors relative ${activeTab === 'paid' ? 'text-primary-500 dark:text-emerald-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                >
                                    Payées
                                    {activeTab === 'paid' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 dark:bg-emerald-400 rounded-t-full"></div>}
                                </button>
                                <button
                                    onClick={() => setActiveTab('refunded')}
                                    className={`pb-3 text-xs md:text-sm font-black uppercase tracking-widest transition-colors relative ${activeTab === 'refunded' ? 'text-primary-500 dark:text-emerald-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                >
                                    Remboursées
                                    {activeTab === 'refunded' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 dark:bg-emerald-400 rounded-t-full"></div>}
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 mb-3 w-full sm:w-auto items-center">
                                <div className="relative w-full sm:w-auto group">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" size={16} />
                                    <input
                                        type="date"
                                        value={filterDate}
                                        onChange={(e) => setFilterDate(e.target.value)}
                                        className="w-full sm:w-44 bg-white dark:bg-dark-950 border-2 border-clair-border dark:border-dark-800 rounded-xl pl-9 pr-8 py-2 text-sm focus:outline-none focus:border-primary-500 transition-colors text-gray-700 dark:text-gray-300 font-bold cursor-pointer"
                                    />
                                    {filterDate && (
                                        <button
                                            onClick={() => setFilterDate('')}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 bg-white dark:bg-dark-950 pl-1"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                                <div className="relative w-full sm:w-auto">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Recherche (ID, Table)..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full sm:w-64 bg-white dark:bg-dark-950 border-2 border-clair-border dark:border-dark-800 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary-500 transition-colors dark:text-white"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {loading && orders.length === 0 ? (
                                <div className="flex justify-center items-center h-64">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                                </div>
                            ) : filteredOrders.length === 0 ? (
                                <div className="h-64 flex flex-col items-center justify-center text-amber-900/30 dark:text-gray-600 gap-4 uppercase font-black tracking-widest text-xs">
                                    <Receipt size={64} className="opacity-40" />
                                    <p>Aucune Commande</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {filteredOrders.map(order => (
                                        <div
                                            key={order.id}
                                            onClick={() => {
                                                setSelectedOrder(order);
                                                setShowOrderModal(true);
                                            }}
                                            className={`bg-white dark:bg-dark-900 border-2 rounded-[2rem] flex flex-col shadow-sm hover:shadow-xl transition-all cursor-pointer group hover:-translate-y-1 ${order.status === 'READY_FOR_PAYMENT'
                                                ? 'border-accent-500 shadow-accent-500/10 hover:shadow-accent-500/20'
                                                : (order.status === 'PAID' || order.status === 'paid')
                                                    ? 'border-primary-200 dark:border-primary-900/50 hover:border-primary-500'
                                                    : order.status === 'REFUNDED'
                                                        ? 'border-clair-border dark:border-dark-800 opacity-60'
                                                        : 'border-clair-border dark:border-dark-800'
                                                }`}
                                        >
                                            <div className="p-4 flex items-center justify-between border-b-2 border-clair-border dark:border-dark-800 bg-[#FAF6F0] dark:bg-dark-950/30 rounded-t-[1.8rem]">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl font-serif font-black text-primary-500 dark:text-white uppercase tracking-widest">#{order.id}</span>
                                                </div>
<<<<<<< HEAD
                                                <div className="flex gap-2 items-center">
                                                    {(order.status === 'PAID' || order.status === 'paid') && (
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedOrder(order);
                                                                setShowReceipt(true);
                                                                setAutoPrint(true);
                                                            }}
                                                            className="p-1.5 rounded-md bg-gray-100 dark:bg-dark-800 text-gray-500 hover:text-clair-dark dark:hover:text-white border border-clair-border dark:border-dark-800 transition-colors shadow-sm"
                                                            title="Impression Rapide"
                                                        >
                                                            <Printer size={12} />
                                                        </button>
                                                    )}
                                                    <div className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${order.status === 'READY_FOR_PAYMENT' ? 'bg-red-500 text-white animate-pulse shadow-md' :
                                                        (order.status === 'PAID' || order.status === 'paid') ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' :
                                                            order.status === 'REFUNDED' ? 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400' :
                                                                'bg-gray-100 dark:bg-dark-800 text-gray-500 dark:text-gray-400'
                                                        }`}>
                                                        {order.status === 'READY_FOR_PAYMENT' ? 'Urgent' : order.status}
                                                    </div>
=======
                                                <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${order.status === 'READY_FOR_PAYMENT' ? 'bg-accent-500 text-white animate-pulse shadow-sm' :
                                                    (order.status === 'PAID' || order.status === 'paid') ? 'bg-primary-50 dark:bg-primary-950/50 text-primary-500 border border-primary-200/50' :
                                                        order.status === 'REFUNDED' ? 'bg-accent-50 dark:bg-accent-950/50 text-accent-500 border border-accent-200/50' :
                                                            'bg-[#FAF6F0] dark:bg-dark-800 text-gray-500 dark:text-gray-400'
                                                    }`}>
                                                    {order.status === 'READY_FOR_PAYMENT' ? 'Urgent' : order.status}
>>>>>>> fec5016
                                                </div>
                                            </div>

                                            <div className="p-5 flex-1 flex flex-col justify-between">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <p className="text-[9px] text-amber-900/60 uppercase font-black tracking-widest">Table / Type</p>
                                                        <p className="text-sm font-black text-clair-dark dark:text-gray-200 mt-1 uppercase tracking-widest">{order.table_number || 'Emporter'}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[9px] text-amber-900/60 uppercase font-black tracking-widest">Heure</p>
                                                        <p className="text-xs font-black text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1 justify-end">
                                                            <Clock size={10} />
                                                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="border-t-2 border-dashed border-clair-border dark:border-dark-800 pt-4 flex justify-between items-end">
                                                    <div className="text-[9px] text-amber-900/60 font-black uppercase tracking-widest">
                                                        {order.OrderItems?.length || 0} Articles
                                                    </div>
                                                    <div className="text-2xl font-serif font-black text-primary-500 dark:text-emerald-500">
                                                        {parseFloat(order.total_amount).toFixed(2)} <span className="text-[10px] text-accent-500 font-black">MAD</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )
            }

            {/* Modals */}
            <OrderDetailsModal
                isOpen={showOrderModal}
                onClose={() => setShowOrderModal(false)}
                order={selectedOrder}
                onPay={handlePayOrder}
                onRefund={handleRefundOrder}
                onPrint={(o) => {
                    setSelectedOrder(o);
                    setShowReceipt(true);
                    setAutoPrint(true);
                }}
            />

            {
                selectedOrder && (
                    <ReceiptModal
                        isOpen={showReceipt}
                        onClose={() => {
                            setShowReceipt(false);
                            setAutoPrint(false);
                            // don't clear selectedOrder here if we want to stay open, but usually close receipt clears it
                        }}
                        order={selectedOrder}
                        cart={selectedOrder.OrderItems?.map(item => ({
                            name: item.Product?.name || 'Item',
                            price: item.price_at_time,
                            quantity: item.quantity
                        })) || []}
                        tableNumber={selectedOrder.table_number}
                        autoPrint={autoPrint}
                        paymentMethod={paymentMethod === 'cash' ? 'Espèces' : 'Carte'}
                    />
                )
            }

        </div >
    );
};

export default CashierDashboard;
