import { useState, useEffect, useContext } from 'react';
import API, { API_BASE_URL } from '../config/api';
import { ShoppingCart, LayoutGrid, Utensils, Send, Printer, Search, Trash2, Plus, Minus, ChefHat, ShoppingBag } from 'lucide-react';
import ReceiptModal from '../components/ReceiptModal';
import PaymentModal from '../components/PaymentModal';
import ConfirmationModal from '../components/ConfirmationModal';
import TableSelectionModal from '../components/TableSelectionModal';
import AdminAuthorizationModal from '../components/AdminAuthorizationModal';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import { PERMISSIONS } from '../config/roles';
import socket from '../config/socket';

const POS = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const { user, hasPermission } = useContext(AuthContext); // Get user context

    // Order State
    const [orderType, setOrderType] = useState('dine-in'); // 'dine-in' | 'takeaway'
    const [tableNumber, setTableNumber] = useState('');
    const [activeOrderId, setActiveOrderId] = useState(null); // ID of loaded order

    const [waiters, setWaiters] = useState([]);
    const [selectedWaiter, setSelectedWaiter] = useState('');

    const getImageUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    useEffect(() => {
        const fetchWaiters = async () => {
            if (user?.role === 'admin' || user?.role === 'cashier') {
                try {
                    const res = await API.get('/api/auth/waiters', {
                        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                    });
                    setWaiters(res.data);
                } catch (e) { }
            }
        };
        fetchWaiters();
    }, [user]);

    // Modals
    const [showReceipt, setShowReceipt] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const [showActiveOrderModal, setShowActiveOrderModal] = useState(false);
    const [showClearCartModal, setShowClearCartModal] = useState(false);
    const [pendingActiveOrder, setPendingActiveOrder] = useState(null);
    const [showTableSelector, setShowTableSelector] = useState(false);
    const [occupiedTables, setOccupiedTables] = useState([]);
    const [showCartMobile, setShowCartMobile] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [autoPrint, setAutoPrint] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [receiptData, setReceiptData] = useState(null); // Snapshot for receipt
    const [showAdminAuth, setShowAdminAuth] = useState(false);

    // Data Fetching
    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const [catRes, prodRes] = await Promise.all([
                    API.get('/api/menu/categories'),
                    API.get('/api/menu/products')
                ]);
                setCategories(catRes.data);
                setProducts(prodRes.data);
            } catch (err) {
                console.error("Failed to fetch menu/order", err);
                toast.error('Erreur de chargement du menu');
            }
        };
        fetchMenu();
    }, []);

    // Fetch Occupied Tables when modal opens
    useEffect(() => {
        if (showTableSelector) {
            API.get('/api/orders/tables/occupied')
                .then(res => setOccupiedTables(res.data.map(String))) // Ensure strings
                .catch(err => console.error(err));
        }
    }, [showTableSelector]);

    // Check Active Order on Table Change
    useEffect(() => {
        if (orderType === 'dine-in' && tableNumber) {
            checkActiveOrder(tableNumber);
        } else {
            setActiveOrderId(null);
        }
    }, [tableNumber, orderType]);

    const checkActiveOrder = async (tableNum) => {
        try {
            const res = await API.get(`/api/orders/table/${tableNum}/active`);
            // Found active order
            setPendingActiveOrder(res.data);
            setShowActiveOrderModal(true);
        } catch (err) {
            // No active order (404), do nothing, proceed as new
            setActiveOrderId(null);
            setPendingActiveOrder(null);
            // DO NOT clear cart here. If user added items then selected table, keep them.
            // setCart([]); 
        }
    };

    const handleContinueOrder = () => {
        if (pendingActiveOrder) {
            setActiveOrderId(pendingActiveOrder.id);

            const existingItems = pendingActiveOrder.OrderItems.map(item => ({
                product_id: item.product_id,
                name: item.Product?.name,
                price: parseFloat(item.price_at_time),
                quantity: item.quantity,
                notes: item.notes || '',
                existing: true // Mark as existing to avoid re-sending
            }));

            // Merge existing items with ONLY NEW items currently in cart (prevent duplicates)
            const newItemsInCart = cart.filter(item => !item.existing);
            setCart([...existingItems, ...newItemsInCart]);

            toast.success(`Commande #${pendingActiveOrder.id} chargée`);
        }
        setShowActiveOrderModal(false);
    };

    const handleCancelOrderSelection = () => {
        setTableNumber(''); // Reset selection
        setShowActiveOrderModal(false);
        setPendingActiveOrder(null);
    };

    // Real-time Order Updates via Socket.io
    useEffect(() => {
        const handleOrderUpdated = (order) => {
            if (order.status === 'READY') {
                const notifiedKey = 'notified_orders';
                const notified = JSON.parse(sessionStorage.getItem(notifiedKey) || '[]');
                
                if (!notified.includes(order.id)) {
                    // Audio Notification Fallback
                    try {
                        const ctx = new (window.AudioContext || window.webkitAudioContext)();
                        const osc = ctx.createOscillator();
                        osc.connect(ctx.destination);
                        osc.frequency.value = 850;
                        osc.start();
                        osc.stop(ctx.currentTime + 0.15);
                    } catch (e) {}

                    toast.success(`Commande #${order.id} (Table ${order.table_number || 'Emporter'}) est PRÊTE !`, {
                        duration: 5000,
                        icon: '🔔',
                        style: { background: '#059669', color: '#fff', fontWeight: 'bold' }
                    });
                    notified.push(order.id);
                    sessionStorage.setItem(notifiedKey, JSON.stringify(notified));
                }
            }
        };

        socket.on('order_updated', handleOrderUpdated);

        return () => {
            socket.off('order_updated', handleOrderUpdated);
        };
    }, []);

    // Cart Logic
    const addToCart = (product) => {
        const existing = cart.find(item => item.product_id === product.id && !item.existing);
        if (existing) {
            setCart(cart.map(item =>
                (item.product_id === product.id && !item.existing) ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                quantity: 1,
                notes: '',
                existing: false
            }]);
        }
        // Sound feedback
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 1000;
            gain.gain.value = 0.1;
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } catch (e) { }
        toast.success(`Ajouté: ${product.name}`, { duration: 1000, icon: '🛒' });
    };

    const updateItemNote = (productId, note) => {
        setCart(cart.map(item =>
            item.product_id === productId && !item.existing ? { ...item, notes: note } : item
        ));
    };

    const updateQuantity = (productId, delta, isExisting) => {
        if (isExisting) return; // Prevent modifying existing sent items in this simplified view

        setCart(cart.map(item => {
            if (item.product_id === productId && !item.existing) {
                const newQty = item.quantity + delta;
                if (newQty <= 0) return null;
                return { ...item, quantity: newQty };
            }
            return item;
        }).filter(Boolean));
    };

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const total = subtotal;

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Checkout Logic
    const handlePaymentConfirm = async (paymentDetails) => {
        try {
            if (activeOrderId) {
                // Update existing order
                const newItems = cart.filter(item => !item.existing);
                if (newItems.length > 0) {
                    await API.post(`/api/orders/${activeOrderId}/items`, { items: newItems });
                }

                await API.put(`/api/orders/${activeOrderId}/status`, {
                    status: 'PAID',
                    payment_method: paymentDetails.method
                });

            } else {
                // Create new order
                const checkoutData = {
                    items: cart,
                    table_number: tableNumber,
                    order_type: tableNumber === 'Emporter' ? 'takeaway' : 'dine-in',
                    status: 'PAID', // Direct checkout
                    payment_method: paymentDetails.method,
                    assignee_id: selectedWaiter || undefined
                };
                await API.post('/api/orders', checkoutData);
            }

            setPaymentMethod(paymentDetails.method || 'cash');
            setAutoPrint(false); // DISABLED AUTO PRINT

            // Snapshot data for receipt before clearing state
            setReceiptData({
                cart: [...cart],
                tableNumber: tableNumber,
                paymentMethod: paymentDetails.method || 'cash',
                orderId: activeOrderId // Optional
            });

            setShowPayment(false);
            setShowReceipt(true);

            toast.success('Paiement validé avec succès !');

            setTimeout(() => {
                setCart([]);
                setTableNumber('');
                setOrderType('dine-in');
                setActiveOrderId(null);
            }, 500);

        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Erreur lors du paiement');
        }
    };

    const handleSendToKitchen = async () => {
        if (cart.length === 0) return toast.error('Panier vide');
        if (orderType === 'dine-in' && !tableNumber) return toast.error('Veuillez sélectionner une table');

        const newItems = cart.filter(item => !item.existing);
        if (newItems.length === 0) return toast.error('Aucun nouvel article à envoyer');

        try {
            if (activeOrderId) {
                // Add to existing
                await API.post(`/api/orders/${activeOrderId}/items`, {
                    items: newItems
                });
                toast.success('Commande mise à jour !', { duration: 3000, icon: '🔄' });
            } else {
                // Create new
                const res = await API.post('/api/orders', {
                    items: cart,
                    table_number: orderType === 'takeaway' ? 'Emporter' : tableNumber,
                    order_type: orderType,
                    status: 'SENT_TO_KITCHEN',
                    assignee_id: selectedWaiter || undefined
                });
                // Set as active
                setActiveOrderId(res.data.id);
                toast.success('Commande envoyée en cuisine !', { duration: 3000, icon: '👨‍🍳' });
            }

            setCart(cart.map(i => ({ ...i, existing: true })));

        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Erreur lors de l’envoi');
        }
    };

    const initiateCheckout = () => {
        if (cart.length === 0) return toast.error('Panier vide');
        if (orderType === 'dine-in' && !tableNumber) return toast.error('Veuillez sélectionner une table');

        // Check ownership for waiters
        if (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id) {
            setShowAdminAuth(true);
            return;
        }

        setShowPayment(true);
    };

    const handlePaymentRequest = async () => {
        if (cart.length === 0) return toast.error('Panier vide');
        if (orderType === 'dine-in' && !tableNumber) return toast.error('Veuillez sélectionner une table');

        // Check ownership for waiters
        if (activeOrderId && pendingActiveOrder && user?.role === 'waiter') {
            if (pendingActiveOrder.user_id !== user.id) {
                setShowAdminAuth(true);
                return;
            }
            if (pendingActiveOrder.status !== 'SERVED') {
                toast.error('Cannot request invoice before the order is served.');
                return;
            }
        }

        // Auto-send to kitchen if completely new order instead of skipping straight to invoice
        if (!activeOrderId) {
            toast.info("Envoi automatique de la commande en cuisine...");
            await handleSendToKitchen();
            return;
        }

        try {
            if (activeOrderId) {
                // Add new items if any
                const newItems = cart.filter(item => !item.existing);
                if (newItems.length > 0) {
                    await API.post(`/api/orders/${activeOrderId}/items`, { items: newItems });
                }

                await API.put(`/api/orders/${activeOrderId}/status`, { status: 'READY_FOR_PAYMENT' });
                toast.success('Demande envoyée à la caisse !', { duration: 4000, icon: '💰' });
            }

            // Mark all items as existing now
            setCart(cart.map(i => ({ ...i, existing: true })));

            // Update local state to reflect the new status instead of clearing the screen
            if (pendingActiveOrder) {
                setPendingActiveOrder({ ...pendingActiveOrder, status: 'READY_FOR_PAYMENT' });
            }
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Erreur lors de la demande de paiement');
        }
    };

    const openTableSelector = () => {
        setShowTableSelector(true);
    };

    const handleFreeTable = async () => {
        if (!pendingActiveOrder) return;

        // Permission Check for Free Table
        if (user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id) {
            toast.error("Vous ne pouvez pas libérer une table qui ne vous appartient pas.");
            return;
        }

        // Prevent freeing table if payment is in progress or completed
        if (['READY_FOR_PAYMENT', 'PAID'].includes(pendingActiveOrder.status)) {
            toast.error("Le paiement est en cours à la caisse. Vous ne pouvez pas libérer cette table manuellement.");
            return;
        }

        if (!window.confirm("Êtes-vous sûr de vouloir libérer cette table ? La commande sera annulée.")) return;

        try {
            await API.put(`/api/orders/${pendingActiveOrder.id}/cancel`);
            toast.success(`Table ${tableNumber} libérée (Commande annulée)`);

            setOccupiedTables(prev => prev.filter(t => t !== tableNumber));

            setTableNumber('');
            setPendingActiveOrder(null);
            setShowActiveOrderModal(false);
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de la libération de la table");
        }
    };

    return (
        <div className="flex h-full overflow-hidden bg-[#0F1117] font-sans text-gray-100">

            {/* ═══════════════════════════════════════════
                LEFT PANEL: Menu (65%)
            ═══════════════════════════════════════════ */}
            <div className="flex w-full lg:w-[65%] flex-col border-r border-white/5">

                {/* ── Top Bar ── */}
                <div className="flex shrink-0 h-auto lg:h-[68px] flex-col md:flex-row items-center justify-between bg-[#0F1117]/90 backdrop-blur-xl px-4 lg:px-6 py-3 lg:py-0 border-b border-white/5 z-10 gap-3">

                    {/* Brand */}
                    <div className="flex items-center gap-3 shrink-0">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6B2B] to-amber-500 flex items-center justify-center shadow-lg shadow-[#FF6B2B]/30">
                            <Utensils className="text-white" size={17} />
                        </div>
                        <h1 className="text-lg font-black tracking-tight text-white">
                            POS <span className="text-[#FF6B2B]">NTT</span>
                        </h1>
                        {user?.username && (
                            <span className="hidden sm:block text-[10px] font-semibold text-slate-500 bg-white/5 border border-white/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {user.username}
                            </span>
                        )}
                    </div>

                    {/* Search */}
                    <div className="relative flex-1 max-w-sm w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                        <input
                            type="text"
                            placeholder="Rechercher un produit..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF6B2B]/50 focus:ring-1 focus:ring-[#FF6B2B]/30 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
                        {/* Sur Place / Emporter toggle */}
                        <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                            <button
                                onClick={() => { setOrderType('dine-in'); setTableNumber(''); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${orderType === 'dine-in' ? 'bg-[#FF6B2B] text-white shadow-md shadow-[#FF6B2B]/30' : 'text-slate-500 hover:text-slate-200'}`}
                            >
                                <Utensils size={12} /><span className="hidden sm:inline">Sur Place</span>
                            </button>
                            <button
                                onClick={() => { setOrderType('takeaway'); setTableNumber('Emporter'); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${orderType === 'takeaway' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30' : 'text-slate-500 hover:text-slate-200'}`}
                            >
                                <ShoppingBag size={12} /><span className="hidden sm:inline">Emporter</span>
                            </button>
                        </div>

                        {/* Table Selector */}
                        {orderType === 'dine-in' && (
                            <button
                                onClick={openTableSelector}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all ${tableNumber ? 'bg-[#FF6B2B]/10 border-[#FF6B2B]/40 text-[#FF6B2B]' : 'bg-white/5 border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'}`}
                            >
                                <span>{tableNumber ? `Table ${tableNumber}` : 'Choisir Table'}</span>
                            </button>
                        )}

                        {/* Waiter selector (cashier/admin only) */}
                        {(user?.role === 'cashier' || user?.role === 'admin') && (
                            <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-3 py-1.5 rounded-xl">
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Serveur:</span>
                                <select
                                    className="bg-transparent text-xs font-bold text-blue-300 focus:outline-none cursor-pointer"
                                    value={selectedWaiter}
                                    onChange={(e) => setSelectedWaiter(e.target.value)}
                                >
                                    <option value="">(Moi-même)</option>
                                    {waiters.map(w => <option key={w.id} value={w.id}>{w.username}</option>)}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Category Pills ── */}
                <div className="px-4 md:px-6 py-3 border-b border-white/5 bg-[#1E2130]/50 overflow-x-auto no-scrollbar shrink-0">
                    <div className="flex gap-2 min-w-max">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all active:scale-95 border ${selectedCategory === null
                                ? 'bg-[#FF6B2B] text-white border-[#FF6B2B] shadow-md shadow-[#FF6B2B]/30'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-white'
                            }`}
                        >
                            <LayoutGrid size={13} /> Tout
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-all active:scale-95 border ${selectedCategory === cat.id
                                    ? 'bg-[#FF6B2B] text-white border-[#FF6B2B] shadow-md shadow-[#FF6B2B]/30'
                                    : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20 hover:text-white'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Product Grid ── */}
                <div className="flex-1 overflow-y-auto p-4 md:p-5 no-scrollbar">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 pb-6">
                        {filteredProducts.map(product => (
                            <div
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="group relative cursor-pointer flex flex-col overflow-hidden rounded-2xl bg-[#1E2130] border border-white/5 hover:border-[#FF6B2B]/40 active:scale-95 transition-all duration-200 hover:shadow-xl hover:shadow-[#FF6B2B]/10"
                            >
                                {/* Image */}
                                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0F1117] relative">
                                    {product.image_url ? (
                                        <img
                                            src={getImageUrl(product.image_url)}
                                            alt={product.name}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 brightness-90 group-hover:brightness-100"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Utensils className="text-slate-700" size={28} />
                                        </div>
                                    )}
                                    {/* Price badge */}
                                    <div className="absolute bottom-2 right-2 bg-[#FF6B2B] px-2 py-0.5 rounded-lg shadow-lg">
                                        <span className="text-[11px] font-black text-white">{parseFloat(product.price).toFixed(0)} <span className="text-[9px] font-bold opacity-80">MAD</span></span>
                                    </div>
                                    {/* Hover overlay */}
                                    <div className="absolute inset-0 bg-[#FF6B2B]/0 group-hover:bg-[#FF6B2B]/10 transition-all duration-200 flex items-center justify-center">
                                        <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-[#FF6B2B] rounded-full p-2 shadow-xl">
                                            <Plus size={16} className="text-white" />
                                        </div>
                                    </div>
                                </div>
                                {/* Name */}
                                <div className="p-2.5">
                                    <h3 className="text-[11px] font-bold text-slate-200 line-clamp-1 uppercase tracking-tight group-hover:text-white transition-colors">
                                        {product.name}
                                    </h3>
                                </div>
                            </div>
                        ))}
                        {filteredProducts.length === 0 && (
                            <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-700">
                                <Utensils size={48} strokeWidth={1} />
                                <p className="mt-3 text-sm font-bold uppercase tracking-widest">Aucun produit trouvé</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════
                CART BACKDROP (mobile)
            ═══════════════════════════════════════════ */}
            {showCartMobile && (
                <div
                    className="fixed inset-0 bg-black/70 z-30 lg:hidden backdrop-blur-sm"
                    onClick={() => setShowCartMobile(false)}
                />
            )}

            {/* ═══════════════════════════════════════════
                RIGHT PANEL: Order/Cart (35%)
            ═══════════════════════════════════════════ */}
            <div className={`fixed lg:static top-0 right-0 h-full w-[90%] sm:w-[400px] lg:w-[35%] flex flex-col bg-[#1E2130] border-l border-white/5 shadow-2xl z-40 transition-transform duration-300 transform ${showCartMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>

                {/* Cart Header */}
                <div className="flex h-[68px] items-center justify-between border-b border-white/5 px-5 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#FF6B2B]/10 border border-[#FF6B2B]/20 p-2 rounded-xl text-[#FF6B2B]">
                            <ShoppingCart size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-white uppercase tracking-widest">Panier</h2>
                            <p className="text-[10px] text-slate-500 font-bold uppercase">
                                {cart.length} article{cart.length !== 1 ? 's' : ''}
                                {activeOrderId && <span className="text-[#FF6B2B] ml-2 animate-pulse">#{activeOrderId}</span>}
                            </p>
                        </div>
                    </div>
                    {cart.length > 0 && (
                        <div className="flex items-center gap-2">
                            {activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id && (
                                <span className="text-[9px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full uppercase font-bold animate-pulse">
                                    Mode Ajout
                                </span>
                            )}
                            <button
                                onClick={() => setShowClearCartModal(true)}
                                className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 transition-all"
                            >
                                <Trash2 size={15} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Cart Table/Type Info */}
                {(tableNumber || orderType === 'takeaway') && (
                    <div className="flex items-center gap-2 px-5 py-2.5 bg-[#FF6B2B]/5 border-b border-[#FF6B2B]/10">
                        <div className="w-2 h-2 rounded-full bg-[#FF6B2B] animate-pulse" />
                        <span className="text-xs font-bold text-[#FF6B2B] uppercase tracking-wider">
                            {orderType === 'takeaway' ? '🛍 À Emporter' : `📋 Table ${tableNumber}`}
                        </span>
                    </div>
                )}

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-2">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-slate-700 space-y-4">
                            <ShoppingCart size={60} strokeWidth={1} />
                            <div className="text-center">
                                <p className="font-bold text-sm uppercase tracking-widest">Panier Vide</p>
                                <p className="text-xs text-slate-600 mt-1">Sélectionnez des produits</p>
                            </div>
                        </div>
                    ) : (
                        cart.map((item, index) => (
                            <div key={index} className={`rounded-2xl border p-3 transition-all ${item.existing
                                ? 'bg-white/3 border-white/5 opacity-60'
                                : 'bg-white/5 border-white/10 hover:border-[#FF6B2B]/30'
                            }`}>
                                <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <h4 className="font-bold text-xs text-slate-200 uppercase tracking-tight truncate">
                                                {item.name}
                                            </h4>
                                            {item.existing && (
                                                <span className="text-[8px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 rounded-full font-bold shrink-0">ENVOYÉ</span>
                                            )}
                                        </div>
                                        <div className="text-[11px] text-[#FF6B2B] font-bold mt-0.5">
                                            {(item.price * item.quantity).toFixed(0)} MAD
                                        </div>
                                    </div>
                                    {!item.existing ? (
                                        <div className="flex items-center gap-1 bg-[#0F1117] rounded-xl p-0.5 border border-white/5 ml-1 shrink-0">
                                            <button onClick={() => updateQuantity(item.product_id, -1, item.existing)} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                                <Minus size={13} />
                                            </button>
                                            <span className="text-xs font-black min-w-[20px] text-center text-white">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.product_id, 1, item.existing)} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                                                <Plus size={13} />
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-black text-slate-500 px-2">×{item.quantity}</span>
                                    )}
                                </div>
                                {!item.existing && (
                                    <input
                                        type="text"
                                        placeholder="Ajouter une note..."
                                        className="w-full mt-2 bg-transparent text-[10px] text-slate-500 placeholder-slate-700 focus:outline-none focus:text-slate-300 border-b border-transparent focus:border-white/10 transition-colors"
                                        value={item.notes}
                                        onChange={(e) => updateItemNote(item.product_id, e.target.value)}
                                    />
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer: Totals + Actions */}
                <div className="bg-[#0F1117] border-t border-white/5 p-5 space-y-4 shrink-0">
                    {/* Totals */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <span>Sous-total</span>
                            <span>{subtotal.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between items-end border-t border-white/5 pt-3">
                            <span className="text-sm font-black text-white uppercase tracking-widest">Total</span>
                            <span className="text-3xl font-black text-[#FF6B2B] leading-none">
                                {total.toFixed(0)}<span className="text-sm text-slate-500 font-bold ml-1">MAD</span>
                            </span>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-[1fr_2fr] gap-3">
                        {/* Cuisine button */}
                        <button
                            onClick={handleSendToKitchen}
                            disabled={cart.length === 0 || cart.every(i => i.existing)}
                            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-3.5 bg-white/5 border border-white/10 text-slate-300 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-400 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChefHat size={19} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Cuisine</span>
                        </button>

                        {/* Invoice / Payment button */}
                        <button
                            onClick={hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? initiateCheckout : handlePaymentRequest}
                            disabled={
                                cart.length === 0 ||
                                (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id) ||
                                (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                            }
                            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 font-black uppercase tracking-wider text-xs transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed shadow-lg ${
                                (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                    ? 'bg-slate-700 text-slate-400'
                                    : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                        ? 'bg-red-500 text-white shadow-red-500/30 animate-pulse'
                                        : 'bg-gradient-to-r from-[#FF6B2B] to-amber-500 text-white shadow-[#FF6B2B]/30 hover:shadow-[#FF6B2B]/50'
                            }`}
                        >
                            <Printer size={16} />
                            <span>
                                {(activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                    ? 'Lecture Seule'
                                    : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                        ? 'Paiement en attente'
                                        : hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? 'Payer' : 'Demander Facture'}
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ReceiptModal
                isOpen={showReceipt}
                onClose={() => {
                    setShowReceipt(false);
                    setAutoPrint(false);
                    setTableNumber('');
                    setOrderType('dine-in');
                    setActiveOrderId(null);
                    setReceiptData(null);
                }}
                cart={receiptData?.cart || []}
                tableNumber={receiptData?.tableNumber || ''}
                autoPrint={autoPrint}
                paymentMethod={receiptData?.paymentMethod === 'cash' ? 'Espèces' : 'Carte'}
            />
            <PaymentModal
                isOpen={showPayment}
                onClose={() => setShowPayment(false)}
                onConfirm={handlePaymentConfirm}
                totalAmount={total}
                tableNumber={orderType === 'takeaway' ? 'Emporter' : tableNumber}
            />
            <TableSelectionModal
                isOpen={showTableSelector}
                onClose={() => setShowTableSelector(false)}
                onSelect={(num) => {
                    if (tableNumber !== num) {
                        setCart(cart.filter(i => !i.existing));
                        setActiveOrderId(null);
                        setPendingActiveOrder(null);
                    }
                    setTableNumber(num);
                    setShowTableSelector(false);
                }}
                occupiedTables={occupiedTables}
                currentTable={tableNumber}
            />
            <AdminAuthorizationModal
                isOpen={showAdminAuth}
                onClose={() => setShowAdminAuth(false)}
                onSuccess={() => setShowPayment(true)}
            />
            <ConfirmationModal
                isOpen={showActiveOrderModal}
                title="Commande Active Détectée"
                message={`La table ${tableNumber} a déjà une commande active (#${pendingActiveOrder?.id}). Que voulez-vous faire ?`}
                onConfirm={handleContinueOrder}
                onClose={handleCancelOrderSelection}
                confirmText="Continuer la commande"
                cancelText="Annuler"
                onOtherAction={handleFreeTable}
                otherActionText="Libérer la table"
            />
            <ConfirmationModal
                isOpen={showClearCartModal}
                title="Vider le Panier"
                message="Voulez-vous vraiment supprimer tous les articles du panier ?"
                onConfirm={() => { setCart([]); setShowClearCartModal(false); toast.success('Panier vidé'); }}
                onClose={() => setShowClearCartModal(false)}
                confirmText="Vider"
                cancelText="Annuler"
                isDanger={true}
            />

            {/* Mobile Cart FAB */}
            <button
                onClick={() => setShowCartMobile(!showCartMobile)}
                className="lg:hidden fixed bottom-24 right-4 z-50 bg-gradient-to-br from-[#FF6B2B] to-amber-500 text-white p-4 rounded-2xl shadow-2xl shadow-[#FF6B2B]/40 active:scale-90 transition-transform"
            >
                <div className="relative">
                    <ShoppingCart size={22} />
                    {cart.length > 0 && (
                        <span className="absolute -top-3 -right-3 bg-white text-[#FF6B2B] text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#FF6B2B]">
                            {cart.reduce((sum, item) => sum + item.quantity, 0)}
                        </span>
                    )}
                </div>
            </button>
        </div>
    );
};

export default POS;
