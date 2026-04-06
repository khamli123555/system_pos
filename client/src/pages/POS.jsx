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
    
    // POS New Features (Phase 3)
    const [waiterNote, setWaiterNote] = useState('');
    const [showModifierModal, setShowModifierModal] = useState(false);
    const [selectedProductForMod, setSelectedProductForMod] = useState(null);
    const [modifierSelections, setModifierSelections] = useState('');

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
            // Keep the active order in sync with the kitchen
            setPendingActiveOrder(prev => {
                if (prev && prev.id === order.id) {
                    return { ...prev, status: order.status };
                }
                return prev;
            });
            // Kitchen bumped -> Order ready
            if (order.status === 'READY') {
                 toast(`Commande Table ${order.table_number || 'Emporter'} prête !`, { icon: '🔔', duration: 5000, style: { background: '#10B981', color: '#fff' } });
            }
        };

        const handleWaiterCalled = (data) => {
            toast(`Le serveur est demandé à la Table ${data.tableNumber || '?'}`, {
                icon: '🛎️', duration: 6000, style: { background: '#E94560', color: '#fff' }
            });
            try {
                const audio = new window.AudioContext();
                const osc = audio.createOscillator();
                osc.connect(audio.destination);
                osc.frequency.setValueAtTime(600, audio.currentTime);
                osc.start();
                osc.stop(audio.currentTime + 0.3);
            } catch (e) { }
        };

        socket.on('order_updated', handleOrderUpdated);
        socket.on('waiter_called', handleWaiterCalled);

        return () => {
            socket.off('order_updated', handleOrderUpdated);
            socket.off('waiter_called', handleWaiterCalled);
        };
    }, []);

    // Keyboard Shortcuts (1-9 category selection)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            const key = parseInt(e.key);
            if (!isNaN(key) && key >= 1 && key <= 9) {
                const index = key - 1;
                if (index < categories.length) setSelectedCategory(categories[index].id);
            } else if (key === 0) {
                setSelectedCategory(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [categories]);

    // Cart Logic
    const initAddToCart = (product) => {
        if (product.stock_quantity <= 0 && product.stock_quantity !== null && product.stock_quantity !== undefined) {
            toast.error('Produit en rupture de stock!');
            return;
        }
        setSelectedProductForMod(product);
        setModifierSelections(''); 
        setShowModifierModal(true);
    };

    const confirmAddToCart = () => {
        const product = selectedProductForMod;
        const currentMod = modifierSelections.trim();
        
        // Find existing with same product AND exact same modifiers
        const existing = cart.find(item => item.product_id === product.id && !item.existing && item.modifiers === currentMod);
        
        if (existing) {
            setCart(cart.map((item) =>
                (item === existing) ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                quantity: 1,
                notes: '',
                modifiers: currentMod,
                existing: false
            }]);
        }
        
        setShowModifierModal(false);
        setSelectedProductForMod(null);
        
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

    const updateItemNote = (cartIndex, note) => {
        setCart(cart.map((item, i) =>
            i === cartIndex && !item.existing ? { ...item, notes: note } : item
        ));
    };

    const updateQuantity = (cartIndex, delta, isExisting) => {
        if (isExisting) return; // Prevent modifying existing sent items in this simplified view

        setCart(cart.map((item, i) => {
            if (i === cartIndex && !item.existing) {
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
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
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
                
                // Update Waiter Note
                if (waiterNote) {
                     await API.put(`/api/orders/${activeOrderId}`, { waiterNote });
                }
                toast.success('Commande mise à jour !', { duration: 3000, icon: '🔄' });
            } else {
                // Create new
                const res = await API.post('/api/orders', {
                    items: cart,
                    table_number: orderType === 'takeaway' ? 'Emporter' : tableNumber,
                    order_type: orderType,
                    status: 'SENT_TO_KITCHEN',
                    assignee_id: selectedWaiter || undefined,
                    waiterNote: waiterNote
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
                toast.error("Impossible de demander l'addition : la commande n'a pas encore été servie.");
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
        <div className="flex h-full overflow-hidden bg-light-bg dark:bg-dark-900 font-sans text-light-text dark:text-white transition-colors duration-200">

            {/* ═══════════════════════════════════════════
                LEFT PANEL: Menu (65%)
            ═══════════════════════════════════════════ */}
            <div className="flex w-full lg:w-[65%] flex-col border-r border-light-border dark:border-white/5">

                {/* ── Top Bar ── */}
                <div className="flex shrink-0 h-auto lg:h-[80px] flex-col md:flex-row items-center justify-between bg-light-surface dark:bg-dark-800 px-4 lg:px-6 py-4 lg:py-0 border-b border-light-border dark:border-white/5 z-10 gap-4 transition-colors duration-200">

                    {/* Brand */}
                    <div className="flex items-center gap-3 shrink-0">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg,#FC5C65,#E84250)', boxShadow: '0 4px 16px rgba(252,92,101,0.35)' }}>
                            <Utensils className="text-white" size={17} />
                        </div>
                        <h1 className="text-lg font-black tracking-tight text-white">
                            POS <span style={{ color: '#FC5C65' }}>NTT</span>
                        </h1>
                        {user?.username && (
                            <span className="hidden sm:block text-[10px] font-semibold text-white/30 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {user.username}
                            </span>
                        )}
                    </div>

                    {/* Search */}
                    <div className="relative flex-1 max-w-sm w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={15} />
                        <input
                            type="text"
                            placeholder="Rechercher un produit..."
                            className="w-full bg-light-card dark:bg-dark-800 border border-light-border dark:border-white/8 rounded-xl py-2 pl-9 pr-4 text-xs text-light-text dark:text-white placeholder-light-muted dark:placeholder-white/20 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/20 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
                        {/* Sur Place / Emporter toggle */}
                        <div className="flex bg-light-card dark:bg-dark-750 rounded-xl p-1.5 border border-light-border dark:border-white/8 shadow-inner">
                            <button
                                onClick={() => { setOrderType('dine-in'); setTableNumber(''); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${orderType === 'dine-in' ? 'bg-brand text-white shadow-xl shadow-brand/30 scale-100' : 'text-light-muted dark:text-white/40 hover:bg-light-surface dark:hover:bg-white/5 hover:text-light-text dark:hover:text-white/80 scale-95'}`}
                            >
                                <Utensils size={14} /><span className="hidden sm:inline">Sur Place</span>
                            </button>
                            <button
                                onClick={() => { setOrderType('takeaway'); setTableNumber('Emporter'); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${orderType === 'takeaway' ? 'bg-accent text-white shadow-xl shadow-accent/30 scale-100' : 'text-light-muted dark:text-white/40 hover:bg-light-surface dark:hover:bg-white/5 hover:text-light-text dark:hover:text-white/80 scale-95'}`}
                            >
                                <ShoppingBag size={14} /><span className="hidden sm:inline">Emporter</span>
                            </button>
                        </div>

                        {/* Massive Table Selector Button */}
                        {orderType === 'dine-in' && (
                            <button
                                onClick={openTableSelector}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 text-[12px] font-black uppercase tracking-widest transition-all shadow-sm active:scale-95 ${tableNumber ? 'bg-brand/10 border-brand text-brand shadow-brand/20' : 'bg-light-surface dark:bg-white/5 border-brand dark:border-brand/50 text-brand shadow-brand/10 hover:bg-brand hover:text-white'}`}
                            >
                                <span>{tableNumber ? `✓ Table ${tableNumber}` : '👉 CHOISIR TABLE'}</span>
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
                <div className="px-4 md:px-6 py-3 border-b border-light-border dark:border-white/5 bg-light-card dark:bg-dark-800 overflow-x-auto no-scrollbar shrink-0 transition-colors duration-200">
                    <div className="flex gap-2 min-w-max">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all active:scale-95 border ${
                                selectedCategory === null
                                    ? 'bg-brand text-white border-brand shadow-brand'
                                    : 'bg-light-surface dark:bg-white/5 border-light-border dark:border-white/8 text-light-muted dark:text-white/40 hover:border-brand/30 hover:text-brand'
                            }`}
                        >
                            <LayoutGrid size={13} /> Tout
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-all active:scale-95 border ${
                                    selectedCategory === cat.id
                                        ? 'bg-brand text-white border-brand shadow-brand'
                                        : 'bg-light-surface dark:bg-white/5 border-light-border dark:border-white/8 text-light-muted dark:text-white/40 hover:border-brand/30 hover:text-brand'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Product Grid ── */}
                <div className="flex-1 overflow-y-auto p-4 md:p-5 no-scrollbar bg-light-bg dark:bg-dark-900 transition-colors duration-200">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 pb-6">
                        {filteredProducts.map(product => (
                            <div
                                key={product.id}
                                onClick={() => initAddToCart(product)}
                                className={`group relative cursor-pointer flex flex-col overflow-hidden rounded-2xl bg-light-surface dark:bg-dark-800 border ${product.stock_quantity <= 0 && product.stock_quantity !== null ? 'border-status-danger/50 opacity-60' : 'border-light-border dark:border-white/5 hover:border-brand/30'} active:scale-95 transition-all duration-200 hover:shadow-xl shadow-sm`}
                            >
                                {/* Image */}
                                <div className="aspect-[4/3] w-full overflow-hidden bg-light-bg dark:bg-dark-900 relative">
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
                                    {/* Stock badge */}
                                    {product.stock_quantity !== null && product.stock_quantity !== undefined && (
                                        <div className={`absolute top-2 left-2 rounded-lg px-2 py-0.5 shadow-lg border ${
                                            product.stock_quantity <= 0 ? 'bg-status-danger/80 border-status-danger' : 
                                            product.stock_quantity <= (product.low_stock_threshold || 5) ? 'bg-status-warning/80 border-status-warning' : 
                                            'bg-success/80 border-success'
                                        }`}>
                                            <span className="text-[10px] font-black text-white uppercase shadow-sm">
                                                {product.stock_quantity <= 0 ? 'Rupture' : product.stock_quantity <= (product.low_stock_threshold || 5) ? `Stock Bas (${product.stock_quantity})` : `Stock (${product.stock_quantity})`}
                                            </span>
                                        </div>
                                    )}
                                    {/* Price badge */}
                                    <div className="absolute bottom-2 right-2 rounded-lg px-2 py-0.5 shadow-lg" style={{ background: '#FC5C65' }}>
                                        <span className="text-[11px] font-black text-white">{parseFloat(product.price).toFixed(0)} <span className="text-[9px] opacity-80">MAD</span></span>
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
                                    <h3 className="text-[11px] font-bold text-light-text dark:text-slate-200 line-clamp-1 uppercase tracking-tight group-hover:text-brand transition-colors">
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
                <div className={`fixed lg:static top-0 right-0 h-full w-[90%] sm:w-[400px] lg:w-[35%] flex flex-col bg-light-card dark:bg-dark-800 border-l border-light-border dark:border-white/5 shadow-card z-40 transition-all duration-300 transform ${showCartMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>

                {/* Cart Header */}
                <div className="flex h-[80px] items-center justify-between border-b border-light-border dark:border-white/5 px-6 shrink-0 bg-light-surface dark:bg-dark-700 transition-colors duration-200">
                    <div className="flex items-center gap-4">
                        <div className="border border-brand/20 p-3 rounded-xl bg-brand/10 text-brand">
                            <ShoppingCart size={22} />
                        </div>
                        <div>
                            <h2 className="text-base font-black text-light-text dark:text-white uppercase tracking-widest">Panier</h2>
                            <p className="text-xs text-light-muted dark:text-white/40 font-bold uppercase">
                                {cart.length} article{cart.length !== 1 ? 's' : ''}
                                {activeOrderId && <span className="ml-2 animate-pulse text-accent">#{activeOrderId}</span>}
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

                {/* Waiter Note */}
                <div className="px-6 py-2 bg-light-card dark:bg-dark-750 border-b border-light-border dark:border-white/5">
                     <input
                         type="text"
                         placeholder="Note générale de la commande (ex: Table en terrasse)"
                         className="w-full bg-light-surface dark:bg-dark-800 text-xs py-2 px-3 rounded-xl border border-light-border dark:border-white/8 text-light-text dark:text-white placeholder-light-muted dark:placeholder-white/30 focus:outline-none focus:border-brand/30 transition-all"
                         value={waiterNote}
                         onChange={(e) => setWaiterNote(e.target.value)}
                     />
                </div>

                {/* Cart Table/Type Info */}
                {(tableNumber || orderType === 'takeaway') && (
                    <div className={`flex items-center gap-3 px-6 py-3 border-b ${orderType === 'takeaway' ? 'bg-accent/5 border-accent/10' : 'bg-brand/5 border-brand/10'}`}>
                        <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${orderType === 'takeaway' ? 'bg-accent' : 'bg-brand'}`} />
                        <span className={`text-sm font-black uppercase tracking-wider ${orderType === 'takeaway' ? 'text-accent' : 'text-brand'}`}>
                            {orderType === 'takeaway' ? '🛍 À Emporter' : `📋 Table ${tableNumber}`}
                        </span>
                    </div>
                )}

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-2">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-light-muted dark:text-dark-600 space-y-4">
                            <ShoppingCart size={60} strokeWidth={1} />
                            <div className="text-center">
                                <p className="font-bold text-sm uppercase tracking-widest">Panier Vide</p>
                                <p className="text-xs mt-1">Sélectionnez des produits</p>
                            </div>
                        </div>
                    ) : (
                        cart.map((item, index) => (
                            <div key={index} className={`rounded-2xl border p-3 transition-all ${
                                item.existing
                                    ? 'bg-light-card dark:bg-white/3 border-light-border dark:border-white/5 opacity-60'
                                    : 'bg-light-surface dark:bg-white/5 border-light-border dark:border-white/10 hover:border-brand/30'
                            }`}>
                                <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                        <h4 className="font-bold text-xs text-light-text dark:text-slate-200 uppercase tracking-tight truncate">
                                                {item.name}
                                            </h4>
                                            {item.existing && (
                                                <span className="text-[8px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 rounded-full font-bold shrink-0">ENVOYÉ</span>
                                            )}
                                        </div>
                                        <div className="text-[12px] font-black text-brand mt-1">
                                            {(item.price * item.quantity).toFixed(0)} MAD
                                        </div>
                                    </div>
                                    {!item.existing ? (
                                        <div className="flex items-center gap-1 bg-light-bg dark:bg-dark-900 rounded-xl p-0.5 border border-light-border dark:border-white/5 ml-1 shrink-0">
                                            <button onClick={() => updateQuantity(index, -1, item.existing)} className="p-1.5 text-light-muted dark:text-slate-400 hover:text-brand dark:hover:text-white hover:bg-light-card dark:hover:bg-white/10 rounded-lg transition-all">
                                                <Minus size={13} />
                                            </button>
                                            <span className="text-xs font-black min-w-[20px] text-center text-light-text dark:text-white">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(index, 1, item.existing)} className="p-1.5 text-light-muted dark:text-slate-400 hover:text-brand dark:hover:text-white hover:bg-light-card dark:hover:bg-white/10 rounded-lg transition-all">
                                                <Plus size={13} />
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="text-xs font-black text-light-muted dark:text-slate-500 px-2">×{item.quantity}</span>
                                    )}
                                </div>
                                {!item.existing && (
                                    <input
                                        type="text"
                                        placeholder="Ajouter une note..."
                                        className="w-full mt-2 bg-transparent text-[10px] text-light-muted dark:text-slate-500 placeholder-light-muted dark:placeholder-slate-700 focus:outline-none focus:text-brand border-b border-transparent focus:border-brand/20 transition-colors"
                                        value={item.notes}
                                        onChange={(e) => updateItemNote(index, e.target.value)}
                                    />
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer: Totals + Actions */}
                <div className="bg-light-card dark:bg-dark-900 border-t border-light-border dark:border-white/5 p-5 space-y-4 shrink-0 transition-colors duration-200">
                    {/* Totals */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold text-light-muted dark:text-white/30 uppercase tracking-wider">
                            <span>Sous-total</span>
                            <span>{subtotal.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between items-end border-t border-light-border dark:border-white/5 pt-3">
                            <span className="text-sm font-black text-light-text dark:text-white uppercase tracking-widest">Total</span>
                            <span className="text-4xl font-black leading-none text-brand">
                                {total.toFixed(0)}<span className="text-lg text-light-muted dark:text-white/30 font-bold ml-1">MAD</span>
                            </span>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-[1fr_2fr] gap-3">
                        {/* Cuisine button */}
                        <button
                            onClick={handleSendToKitchen}
                            disabled={cart.length === 0 || cart.every(i => i.existing)}
                            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-3.5 border border-white/8 text-white/30 hover:bg-success/10 hover:border-success/30 hover:text-success transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                            style={{ background: 'rgba(255,255,255,0.03)' }}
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
                            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 font-black uppercase tracking-wider text-xs transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed`}
                            style={{
                                background: (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                    ? '#374151'
                                    : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                        ? '#FF7675'
                                        : 'linear-gradient(135deg, #FC5C65, #E84250)',
                                color: 'white',
                                boxShadow: '0 4px 20px rgba(252,92,101,0.35)',
                            }}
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

            {/* Modifier Modal */}
            <ConfirmationModal
                isOpen={showModifierModal}
                title={`Options pour ${selectedProductForMod?.name}`}
                message={
                    <div className="mt-4 flex flex-col gap-3 text-left">
                        <label className="text-sm font-bold text-light-text dark:text-white uppercase">Modificateurs / Suppléments:</label>
                        <input
                            type="text"
                            placeholder="ex: Sans oignons, Supplément Fromage..."
                            className="w-full bg-light-bg dark:bg-dark-900 border border-light-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand/50 text-light-text dark:text-white"
                            value={modifierSelections}
                            onChange={(e) => setModifierSelections(e.target.value)}
                            autoFocus
                        />
                    </div>
                }
                onConfirm={confirmAddToCart}
                onClose={() => {setShowModifierModal(false); setSelectedProductForMod(null);}}
                confirmText="Ajouter au Panier"
                cancelText="Annuler"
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
