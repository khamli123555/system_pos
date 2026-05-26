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

    // Polling for Ready Orders (Notification)
    useEffect(() => {
        const checkReadyOrders = async () => {
            try {
                const res = await API.get('/api/orders');
                const readyOrders = res.data.filter(o => o.status === 'READY');
                const notifiedKey = 'notified_orders';
                const notified = JSON.parse(Number(sessionStorage.getItem(notifiedKey) || '[]'));

                readyOrders.forEach(order => {
                    if (!notified.includes(order.id)) {
                        try {
                            const ctx = new (window.AudioContext || window.webkitAudioContext)();
                            const osc = ctx.createOscillator();
                            const gain = ctx.createGain();
                            osc.connect(gain);
                            gain.connect(ctx.destination);
                            osc.type = 'sine';
                            osc.frequency.value = 850;
                            gain.gain.setValueAtTime(0.2, ctx.currentTime);

                            // Play a double beep
                            osc.start(ctx.currentTime);
                            gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.15);
                            osc.stop(ctx.currentTime + 0.15);

                            const osc2 = ctx.createOscillator();
                            const gain2 = ctx.createGain();
                            osc2.connect(gain2);
                            gain2.connect(ctx.destination);
                            osc2.type = 'sine';
                            osc2.frequency.value = 850;
                            gain2.gain.setValueAtTime(0.2, ctx.currentTime + 0.25);

                            osc2.start(ctx.currentTime + 0.25);
                            gain2.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.4);
                            osc2.stop(ctx.currentTime + 0.4);
                        } catch (e) { }

                        toast.success(`Commande #${order.id} (Table ${order.table_number}) est PRÊTE !`, {
                            duration: 5000,
                            icon: '🔔',
                            style: { background: '#059669', color: '#fff', fontWeight: 'bold' }
                        });
                        notified.push(order.id);
                    }
                });
                sessionStorage.setItem(notifiedKey, JSON.stringify(notified));

            } catch (err) { }
        };

        const interval = setInterval(checkReadyOrders, 10000);
        return () => clearInterval(interval);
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
            let finalOrderId = activeOrderId;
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
                const res = await API.post('/api/orders', checkoutData);
                if (res && res.data && res.data.id) {
                    finalOrderId = res.data.id;
                }
            }

            setPaymentMethod(paymentDetails.method || 'cash');
            setAutoPrint(false); // DISABLED AUTO PRINT

            // Snapshot data for receipt before clearing state
            setReceiptData({
                cart: [...cart],
                tableNumber: tableNumber,
                paymentMethod: paymentDetails.method || 'cash',
                orderId: finalOrderId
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
        <div className="flex h-screen overflow-hidden bg-dark-950 font-sans text-gray-100">
            {/* Left Sidebar: Categories & Products */}
            <div className="flex w-full lg:w-3/4 flex-col border-r border-clair-border dark:border-dark-800 transition-colors duration-300">
                {/* Header Section */}
                <div className="flex h-auto lg:h-20 flex-col md:flex-row items-center justify-between bg-clair-card/90 dark:bg-dark-900/80 backdrop-blur-md px-4 lg:px-6 py-4 lg:py-0 shadow-lg border-b border-clair-border dark:border-dark-800 z-10 transition-colors duration-300 gap-4">
                    <div className="flex items-center justify-between w-full md:w-auto gap-3">
                        <h1 className="text-xl font-black uppercase tracking-widest text-orange-500 dark:text-accent-500">
                            POS <span className="inline text-emerald-600 dark:text-emerald-500">System</span>
                        </h1>
                    </div>

                    <div className="flex w-full md:flex-1 max-w-lg mx-0 md:mx-8 gap-4 order-3 md:order-none">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-500" size={18} />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="w-full bg-white dark:bg-dark-900/50 border border-clair-border dark:border-dark-800 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/50 dark:focus:ring-accent-500/50 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-clair-dark dark:text-white font-bold transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Order Settings */}
                    <div className="flex w-full md:w-auto items-center flex-wrap gap-3 justify-center">
                        {/* Order Type Toggle */}
                        <div className="flex bg-emerald-50 dark:bg-emerald-950 rounded-xl p-1 border border-emerald-100 dark:border-dark-800 transition-colors overflow-hidden">
                            <button
                                onClick={() => { setOrderType('dine-in'); setTableNumber(''); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center justify-center gap-1 md:gap-2 px-2 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-bold uppercase transition-all ${orderType === 'dine-in' ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow' : 'text-emerald-600 dark:text-emerald-500 hover:text-emerald-800 dark:hover:text-white'}`}
                            >
                                <Utensils size={14} /> <span className="hidden sm:inline">Sur Place</span>
                            </button>
                            <button
                                onClick={() => { setOrderType('takeaway'); setTableNumber('Emporter'); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                                className={`flex items-center justify-center gap-1 md:gap-2 px-2 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-bold uppercase transition-all ${orderType === 'takeaway' ? 'bg-orange-500 dark:bg-accent-600 text-white shadow' : 'text-emerald-600 dark:text-emerald-500 hover:text-emerald-800 dark:hover:text-white'}`}
                            >
                                <ShoppingBag size={14} /> <span className="hidden sm:inline">Emporter</span>
                            </button>
                        </div>

                        {/* Table Selector (Only for Dine-in) */}
                        {orderType === 'dine-in' && (
                            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950 px-4 py-2 rounded-xl border border-emerald-100 dark:border-dark-800 animate-fade-in transition-colors">
                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-500 uppercase">Table:</span>
                                <button
                                    onClick={openTableSelector}
                                    className="px-3 text-sm font-bold text-orange-600 dark:text-accent-400 focus:outline-none hover:text-orange-800 dark:hover:text-white transition-colors uppercase tracking-widest min-w-[60px] text-left"
                                >
                                    {tableNumber ? `T-${tableNumber}` : 'CHOISIR'}
                                </button>
                            </div>
                        )}

                        {/* Waiter Selector (Only for Cashier/Admin) */}
                        {(user?.role === 'cashier' || user?.role === 'admin') && (
                            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950 px-4 py-2 rounded-xl border border-blue-100 dark:border-dark-800 animate-fade-in transition-colors">
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-500 uppercase">Serveur:</span>
                                <select
                                    className="bg-transparent text-sm font-bold text-blue-600 dark:text-blue-400 focus:outline-none cursor-pointer"
                                    value={selectedWaiter}
                                    onChange={(e) => setSelectedWaiter(e.target.value)}
                                >
                                    <option value="">(Moimême)</option>
                                    {waiters.map(w => (
                                        <option key={w.id} value={w.id}>{w.username}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {/* Categories Bar */}
                <div className="flex-1 overflow-hidden flex flex-col bg-clair-cream dark:bg-dark-950 transition-colors duration-300">
                    <div className="p-4 md:p-6 pb-2 border-b border-clair-border dark:border-dark-800 bg-gray-50/50 dark:bg-dark-900/30 overflow-x-auto no-scrollbar transition-colors">
                        <div className="flex gap-2 pb-2 min-w-max">
                            <button
                                onClick={() => setSelectedCategory(null)}
                                className={`px-4 py-2 rounded-xl text-xs font-black transition-all transform active:scale-95 flex items-center gap-2 uppercase tracking-widest ${selectedCategory === null
                                    ? 'bg-orange-500 dark:bg-emerald-600 text-white shadow-lg shadow-orange-500/30 dark:shadow-emerald-900/30'
                                    : 'bg-white dark:bg-dark-800 text-gray-500 dark:text-gray-400 hover:bg-orange-50 dark:hover:bg-dark-700 hover:text-orange-600 border border-clair-border dark:border-dark-700'
                                    }`}
                            >
                                <LayoutGrid size={16} /> Tout
                            </button>
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all transform active:scale-95 uppercase tracking-widest whitespace-nowrap ${selectedCategory === cat.id
                                        ? 'bg-orange-500 dark:bg-emerald-600 text-white shadow-lg shadow-orange-500/30 dark:shadow-emerald-900/30'
                                        : 'bg-white dark:bg-dark-800 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-dark-700 border border-emerald-100 dark:border-dark-700'
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 md:p-6 no-scrollbar relative w-full mb-20 lg:mb-0">
                        <div className="grid grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-3 md:gap-5">
                            {filteredProducts.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className="group relative cursor-pointer flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-emerald-900/10 border border-clair-border dark:border-dark-800 p-3 transition-all hover:bg-orange-50 dark:hover:bg-emerald-800/20 hover:border-orange-300 dark:hover:border-accent-500/50 active:scale-95 shadow-sm hover:shadow-xl hover:shadow-orange-900/5 dark:hover:shadow-accent-900/10"
                                >
                                    <div className="aspect-[4/3] w-full mb-3 overflow-hidden rounded-xl bg-clair-card dark:bg-dark-900/50 relative">
                                        {product.image_url ? (
                                            <img
                                                src={getImageUrl(product.image_url)}
                                                alt={product.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Utensils className="text-emerald-200 dark:text-emerald-800" size={32} />
                                            </div>
                                        )}
                                        <div className="absolute top-2 right-2 bg-white/90 dark:bg-dark-950/80 backdrop-blur-sm px-2 py-1 rounded-lg border border-clair-border dark:border-dark-800 shadow-sm">
                                            <span className="text-xs font-black text-orange-600 dark:text-accent-400">{parseFloat(product.price).toFixed(0)}</span>
                                        </div>
                                    </div>
                                    <div className="mt-auto px-1">
                                        <h3 className="text-sm font-bold text-clair-dark dark:text-gray-200 line-clamp-1 group-hover:text-orange-600 dark:group-hover:text-white uppercase tracking-tight mb-1 transition-colors">{product.name}</h3>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Cart Backdrop for Mobile */}
            {showCartMobile && (
                <div
                    className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
                    onClick={() => setShowCartMobile(false)}
                />
            )}

            {/* Right Sidebar: Cart */}
            <div className={`fixed lg:static top-0 right-0 h-full w-[85%] sm:w-96 lg:w-1/4 flex flex-col bg-clair-card dark:bg-dark-900 border-l border-clair-border dark:border-emerald-900 shadow-2xl z-40 transition-transform duration-300 transform ${showCartMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
                <div className="flex h-20 items-center justify-between border-b border-clair-border dark:border-dark-800 px-4 lg:px-6 bg-emerald-50 dark:bg-emerald-950/20 transition-colors shrink-0">
                    <div className="flex items-center gap-2 lg:gap-3">
                        <div className="bg-emerald-100 dark:bg-emerald-500/10 p-2 rounded-lg text-emerald-600 dark:text-emerald-500">
                            <ShoppingCart size={20} />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-clair-dark dark:text-white uppercase tracking-widest">Panier</h2>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase">{cart.length} Articles</p>
                            {activeOrderId && <span className="text-[10px] text-orange-500 dark:text-accent-500 font-bold animate-pulse">COMMANDE #{activeOrderId}</span>}
                        </div>
                    </div>
                    {cart.length > 0 && (
                        <div className="flex items-center gap-2">
                            {/* Show Ownership Banner/Badge */}
                            {activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id && (
                                <span className="text-[10px] bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-500 px-2 py-1 rounded border border-yellow-300 dark:border-yellow-500/30 uppercase font-bold animate-pulse">
                                    Mode Ajout
                                </span>
                            )}
                            <button
                                onClick={() => setShowClearCartModal(true)}
                                className="bg-red-100 dark:bg-red-500/10 hover:bg-red-200 dark:hover:bg-red-500/20 p-2 rounded-lg text-red-600 dark:text-red-400 transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 no-scrollbar space-y-3">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-emerald-200 dark:text-emerald-800/40 space-y-6">
                            <ShoppingCart size={80} strokeWidth={1} />
                            <p className="font-bold text-sm uppercase tracking-widest">Panier Vide</p>
                        </div>
                    ) : (
                        cart.map((item, index) => (
                            <div key={index} className={`flex flex-col gap-2 rounded-xl border p-3 transition-colors group ${item.existing ? 'bg-gray-50 dark:bg-dark-900/40 border-gray-200 dark:border-dark-800 opacity-70' : 'bg-white dark:bg-dark-900/80 border-clair-border dark:border-dark-800 hover:border-emerald-300 dark:hover:border-emerald-500/30 shadow-sm'}`}>
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-sm text-clair-dark dark:text-gray-200 uppercase tracking-tight truncate">
                                            {item.name} {item.existing && <span className="text-[9px] text-emerald-600 dark:text-emerald-500 bg-emerald-100 dark:bg-emerald-900/50 px-1 rounded ml-1">ENVOYÉ</span>}
                                        </h4>
                                        <div className="text-[10px] text-orange-600 dark:text-accent-400 font-bold mt-0.5">
                                            {item.price.toFixed(0)} MAD
                                        </div>
                                    </div>
                                    {!item.existing && (
                                        <div className="flex items-center gap-2 bg-clair-cream dark:bg-dark-950 rounded-lg p-1 border border-clair-border dark:border-dark-800 ml-2">
                                            <button onClick={() => updateQuantity(item.product_id, -1, item.existing)} className="p-2 md:p-1 text-gray-500 dark:text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded transition-all"><Minus size={16} /></button>
                                            <span className="text-sm font-black min-w-[20px] text-center text-clair-dark dark:text-white">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.product_id, 1, item.existing)} className="p-2 md:p-1 text-gray-500 dark:text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded transition-all"><Plus size={16} /></button>
                                        </div>
                                    )}
                                    {item.existing && (
                                        <div className="flex items-center px-2 py-1">
                                            <span className="text-xs font-black min-w-[20px] text-center text-clair-dark dark:text-white">x{item.quantity}</span>
                                        </div>
                                    )}
                                </div>
                                {!item.existing && (
                                    <input
                                        type="text"
                                        placeholder="Ajouter une note..."
                                        className="w-full bg-transparent text-[10px] text-gray-600 dark:text-gray-400 placeholder:text-gray-400 dark:placeholder:text-emerald-900 focus:outline-none focus:text-emerald-600 dark:focus:text-emerald-400 border-b border-transparent focus:border-emerald-300 dark:focus:border-emerald-800 transition-colors"
                                        value={item.notes}
                                        onChange={(e) => updateItemNote(item.product_id, e.target.value)}
                                    />
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer Actions */}
                <div className="bg-clair-card dark:bg-dark-900 border-t border-clair-border dark:border-dark-800 p-5 shadow-[0_-10px_40px_-5px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_-5px_rgba(0,0,0,0.5)] z-20 transition-colors">
                    <div className="space-y-3 mb-5">
                        <div className="flex justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            <span>Sous-total</span>
                            <span>{subtotal.toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between items-end border-t border-dashed border-clair-border dark:border-dark-800 pt-3">
                            <span className="text-sm font-black text-clair-dark dark:text-white uppercase tracking-widest">Total</span>
                            <span className="text-2xl md:text-3xl font-black text-orange-600 dark:text-accent-500 leading-none">{total.toFixed(0)} <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400 font-bold">MAD</span></span>
                        </div>
                    </div>

                    <div className="grid grid-cols-[1fr_2fr] gap-3">
                        <button
                            onClick={handleSendToKitchen}
                            disabled={cart.length === 0 || cart.every(i => i.existing)}
                            className="flex flex-col items-center justify-center gap-1 rounded-xl py-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-dark-800 hover:bg-emerald-200 dark:hover:bg-emerald-800/50 hover:text-emerald-900 dark:hover:text-white hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChefHat size={20} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Cuisine</span>
                        </button>

                        <button
                            onClick={hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? initiateCheckout : handlePaymentRequest}
                            disabled={cart.length === 0 || (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id) || (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))}
                            className={`flex items-center justify-center gap-3 rounded-xl py-3 font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none ${(activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                ? 'bg-gray-300 text-gray-500 dark:bg-gray-600 dark:text-gray-300 cursor-not-allowed'
                                : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                    ? 'bg-red-500 text-white shadow-lg cursor-not-allowed animate-pulse'
                                    : 'bg-orange-500 dark:bg-accent-600 text-white shadow-lg shadow-orange-500/40 dark:shadow-accent-900/40 hover:bg-orange-600 dark:hover:bg-accent-500'
                                }`}
                        >
                            <span className="text-[10px] md:text-xs text-center flex-1">
                                {(activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                    ? 'Lecture Seule'
                                    : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                        ? 'Paiement en attente'
                                        : (hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? 'Payer' : 'Demander Facture')}
                            </span>
                            <div className="bg-white/20 p-1.5 rounded-lg hidden sm:block">
                                <Printer size={16} />
                            </div>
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
                    setReceiptData(null); // Clear snapshot
                }}
                order={{ id: receiptData?.orderId }}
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

            {/* Table Selector Modal */}
            <TableSelectionModal
                isOpen={showTableSelector}
                onClose={() => setShowTableSelector(false)}
                onSelect={(num) => {
                    if (tableNumber !== num) {
                        setCart(cart.filter(i => !i.existing)); // Keep new, un-sent items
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
                onSuccess={() => {
                    setShowPayment(true);
                }}
            />

            {/* Confirmation Modal */}
            <ConfirmationModal
                isOpen={showActiveOrderModal}
                title="Commande Active Détectée"
                message={`La table ${tableNumber} a déjà une commande active (#${pendingActiveOrder?.id}). Que voulez-vous faire ?`}
                onConfirm={handleContinueOrder}
                onClose={handleCancelOrderSelection} // Use onClose to handle "X" and Cancel button
                confirmText="Continuer la commande"
                cancelText="Annuler"
                onOtherAction={handleFreeTable}
                otherActionText="Libérer la table"
            />

            {/* Clear Cart Confirmation */}
            <ConfirmationModal
                isOpen={showClearCartModal}
                title="Vider le Panier"
                message="Voulez-vous vraiment supprimer tous les articles du panier ?"
                onConfirm={() => {
                    setCart([]);
                    setShowClearCartModal(false);
                    toast.success('Panier vidé');
                }}
                onClose={() => setShowClearCartModal(false)}
                confirmText="Vider"
                cancelText="Annuler"
                isDanger={true}
            />

            {/* Mobile Cart Toggle Button */}
            <button
                onClick={() => setShowCartMobile(!showCartMobile)}
                className="lg:hidden fixed bottom-24 lg:bottom-6 right-4 lg:right-6 z-50 bg-orange-500 dark:bg-emerald-600 text-white p-4 rounded-full shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-transform active:scale-90"
            >
                <div className="relative">
                    <ShoppingCart size={24} />
                    {cart.length > 0 && (
                        <span className="absolute -top-3 -right-3 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-orange-500 dark:border-emerald-600">
                            {cart.reduce((sum, item) => sum + item.quantity, 0)}
                        </span>
                    )}
                </div>
            </button>
        </div>
    );
};

export default POS;
