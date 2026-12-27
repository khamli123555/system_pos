import { useState, useEffect, useContext } from 'react';
import API, { API_BASE_URL } from '../config/api';
import { ShoppingCart, LayoutGrid, Utensils, Send, Printer, Search, Trash2, Plus, Minus, ChefHat, ShoppingBag, Settings, LogOut, Moon, Sun, Bell } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import ReceiptModal from '../components/ReceiptModal';
import PaymentModal from '../components/PaymentModal';
import ConfirmationModal from '../components/ConfirmationModal';
import TableSelectionModal from '../components/TableSelectionModal';
import AdminAuthorizationModal from '../components/AdminAuthorizationModal';
import toast from 'react-hot-toast';
import { AuthContext } from '../contexts/AuthContext';
import { PERMISSIONS } from '../config/roles';
import socket from '../config/socket';

// Moroccan Cobalt/Emerald Modernized Category SVG Logos
const ZellijAllIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:rotate-45'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z" fill={active ? "rgba(255,255,255,0.25)" : "none"} />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
);

const StartersIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-105'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12C2 17 6 20 12 20C18 20 22 17 22 12H2Z" fill={active ? "rgba(255,255,255,0.2)" : "none"} />
        <path d="M12 3V6M8 4C8.5 5 7.5 7 8 8M16 4C16.5 5 15.5 7 16 8" />
        <path d="M6 12H18" strokeDasharray="1.5 1.5" />
    </svg>
);

const TaginesIcon = ({ active }) => (
    <svg className={`w-7 h-7 transition-all duration-300 ${active ? 'scale-115' : 'group-hover:-translate-y-0.5'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3.5C12 3.5 17 11 18 13C19.5 15.5 19 16.5 19 17.5H5C5 16.5 4.5 15.5 6 13C7 11 12 3.5 12 3.5Z" fill={active ? "rgba(255,255,255,0.25)" : "none"} />
        <path d="M3 19C3 19 5 17.5 12 17.5C19 17.5 21 19 21 19C21 20.5 18 21.5 12 21.5C6 21.5 3 20.5 3 19Z" fill={active ? "currentColor" : "none"} fillOpacity={active ? "0.2" : "0"} />
        <circle cx="12" cy="3.5" r="1.5" fill="currentColor" />
    </svg>
);

const CouscousIcon = ({ active }) => (
    <svg className={`w-7 h-7 transition-all duration-300 ${active ? 'scale-115' : 'group-hover:scale-105'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 12C8 9.5 10 7.5 12 7.5C14 7.5 16 9.5 18 12H6Z" fill={active ? "rgba(255,255,255,0.4)" : "none"} />
        <path d="M10 2.5C10.5 4 9.5 5 10 6M14 2.5C14.5 4 13.5 5 14 6" />
        <path d="M4 12C4 16.5 7 19.5 12 19.5C17 19.5 20 16.5 20 12H4Z" fill={active ? "rgba(255,255,255,0.2)" : "none"} />
    </svg>
);

const DessertsIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:bounce'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5C10 2.5 8 4.5 8 7C8 9.5 10 11 12 11C14 11 16 9.5 16 7C16 4.5 14 2.5 12 2.5Z" fill={active ? "rgba(255,255,255,0.3)" : "none"} />
        <path d="M6 12L8 20.5C8.2 21.4 9 22 10 22H14C15 22 15.8 21.4 16 20.5L18 12H6Z" fill={active ? "rgba(255,255,255,0.15)" : "none"} />
        <circle cx="12" cy="2.5" r="1" fill="currentColor" />
    </svg>
);

const DrinksIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:rotate-6'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3.5H18L16 20C15.8 21 15 22 14 22H10C9 22 8.2 21 8 20L6 3.5Z" fill={active ? "rgba(255,255,255,0.2)" : "none"} />
        <path d="M7 11.5H17" strokeDasharray="2 2" />
        <path d="M15 2L10 15" />
        <path d="M12 5.5C11.5 6.5 9.5 6.5 9.5 8C9.5 9.5 11 9.5 11 9.5" />
    </svg>
);

const FastFoodIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-105'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11.5" width="18" height="4" rx="2" fill={active ? "rgba(255,255,255,0.3)" : "none"} />
        <path d="M4 11.5C4 7.5 7 4.5 12 4.5C17 4.5 20 7.5 20 11.5H4Z" />
        <path d="M5 15.5C5 18.5 8 20.5 12 20.5C16 20.5 19 18.5 19 15.5" />
    </svg>
);

const GrillIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-105'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5C12 2.5 16 6.5 16 9.5C16 13.5 12 16.5 12 16.5C12 16.5 8 13.5 8 9.5C8 6.5 12 2.5 12 2.5Z" fill={active ? "rgba(255,255,255,0.3)" : "none"} />
        <path d="M4 17.5H20" strokeWidth="2" />
        <path d="M7 17.5V21.5M12 17.5V22.5M17 17.5V21.5" />
    </svg>
);

const SaladIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-105'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11.5C3 16.5 7 19.5 12 19.5C17 19.5 21 16.5 21 11.5H3Z" fill={active ? "rgba(255,255,255,0.2)" : "none"} />
        <path d="M12 4.5C10.5 6 8.5 6.5 7 7M12 4.5C13.5 6 15.5 6.5 17 7M12 4.5V11.5" />
        <path d="M5 11.5C6.5 9.5 9.5 8.5 12 8.5C14.5 8.5 17.5 9.5 19 11.5" />
    </svg>
);

const TransactionsIcon = ({ active }) => (
    <svg className={`w-6 h-6 transition-all duration-300 ${active ? 'scale-110 rotate-12' : 'group-hover:-rotate-12'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" fill={active ? "rgba(255,255,255,0.2)" : "none"} />
        <path d="M14 2V8H20" />
        <path d="M16 13H8M16 17H8M10 9H8" />
    </svg>
);

const getCategoryIconComponent = (name, active) => {
    const nameLower = (name || '').toLowerCase();
    if (nameLower.includes('starter') || nameLower.includes('entrée')) {
        return <StartersIcon active={active} />;
    } else if (nameLower.includes('tagine')) {
        return <TaginesIcon active={active} />;
    } else if (nameLower.includes('couscous')) {
        return <CouscousIcon active={active} />;
    } else if (nameLower.includes('dessert')) {
        return <DessertsIcon active={active} />;
    } else if (nameLower.includes('drink') || nameLower.includes('boisson')) {
        return <DrinksIcon active={active} />;
    } else if (nameLower.includes('fast') || nameLower.includes('burger') || nameLower.includes('tacos')) {
        return <FastFoodIcon active={active} />;
    } else if (nameLower.includes('grill') || nameLower.includes('chwa') || nameLower.includes('brochette')) {
        return <GrillIcon active={active} />;
    } else if (nameLower.includes('salad')) {
        return <SaladIcon active={active} />;
    } else {
        return <StartersIcon active={active} />;
    }
};

const POS = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [sauces, setSauces] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [allOrdersList, setAllOrdersList] = useState([]);
    const [txStatusFilter, setTxStatusFilter] = useState('ALL');
    const [txSearchQuery, setTxSearchQuery] = useState('');
    const { user, hasPermission, logout } = useContext(AuthContext); // Get user context

    // Customization Modal states
    const [customizerOpen, setCustomizerOpen] = useState(false);
    const [customizerProduct, setCustomizerProduct] = useState(null);
    const [selectedSauces, setSelectedSauces] = useState([]);
    const [selectedOption, setSelectedOption] = useState('');
    const [selectedTemp, setSelectedTemp] = useState('');
    const [selectedSugar, setSelectedSugar] = useState('');
    const [selectedExtras, setSelectedExtras] = useState([]);
    const [customNote, setCustomNote] = useState('');

    // Dynamic notifications bell & settings modal states
    const [activeOrders, setActiveOrders] = useState([]);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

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
                const [catRes, prodRes, sauceRes] = await Promise.all([
                    API.get('/api/menu/categories'),
                    API.get('/api/menu/products'),
                    API.get('/api/menu/sauces')
                ]);
                setCategories(catRes.data);
                setProducts(prodRes.data);
                setSauces(sauceRes.data.filter(s => s.is_available));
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

<<<<<<< HEAD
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
=======
    // Helper to mark an order as served in real-time
    const handleMarkAsServed = async (orderId) => {
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: 'SERVED' }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            toast.success("Commande marquée comme servie ! 🍽️");
            // Refresh list immediately
            const res = await API.get('/api/orders');
            const allOrders = res.data;
            const waiterActive = allOrders.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED'].includes(o.status) &&
                (!user || user.role !== 'waiter' || o.user_id === user.id)
            );
            setActiveOrders(waiterActive);
            setAllOrdersList(allOrders);
        } catch (err) {
            toast.error("Erreur lors de la mise à jour");
        }
    };

    const handleLoadOrder = (order) => {
        if (!order) return;
        setActiveOrderId(order.id);
        setOrderType(order.table_number ? 'dine-in' : 'takeaway');
        setTableNumber(order.table_number || '');
        
        const items = order.OrderItems.map(item => ({
            product_id: item.product_id,
            name: item.Product?.name || 'Produit',
            price: parseFloat(item.price_at_time || item.price || 0),
            quantity: item.quantity,
            notes: item.notes || '',
            existing: true
        }));
        
        setCart(items);
        setSelectedCategory(null); // Switch to products view
        toast.success(`Commande #${order.id} chargée dans le panier ! 🛒`, {
            style: { background: '#005CA9', color: '#fff', fontWeight: 'bold' }
        });
    };

    // Polling for Ready Orders (Notification)
    useEffect(() => {
        const checkReadyOrders = async () => {
            try {
                const res = await API.get('/api/orders');
                const allOrders = res.data;
                
                // Store active waiter/cashier orders for live status bell list
                const waiterActive = allOrders.filter(o => 
                    ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED'].includes(o.status) &&
                    (!user || user.role !== 'waiter' || o.user_id === user.id)
                );
                setActiveOrders(waiterActive);
                setAllOrdersList(allOrders);

                const readyOrders = allOrders.filter(o => o.status === 'READY');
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

                        toast.success(`Commande #${order.id} (Table ${order.table_number}) est PRÊTE ! 🔔`, {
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

        checkReadyOrders(); // Fetch immediately on load
        const interval = setInterval(checkReadyOrders, 10000);
        return () => clearInterval(interval);
    }, [user]);
>>>>>>> fec5016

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
<<<<<<< HEAD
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
=======
    const isCustomizable = (product) => {
        if (!product) return false;
        const nameLower = product.name.toLowerCase();
        const categoryName = categories.find(c => c.id === product.category_id)?.name || '';
        const catLower = categoryName.toLowerCase();
        
        return (
            nameLower.includes('tacos') ||
            nameLower.includes('burger') ||
            nameLower.includes('sandwich') ||
            nameLower.includes('panini') ||
            nameLower.includes('wrap') ||
            nameLower.includes('thé') ||
            nameLower.includes('tea') ||
            nameLower.includes('café') ||
            nameLower.includes('coffee') ||
            nameLower.includes('jus') ||
            nameLower.includes('boisson') ||
            catLower.includes('tacos') ||
            catLower.includes('burger') ||
            catLower.includes('sandwich') ||
            catLower.includes('panini') ||
            catLower.includes('boisson') ||
            catLower.includes('boissons') ||
            catLower.includes('drinks')
        );
    };

    const getProductType = (product) => {
        if (!product) return 'generic';
        const nameLower = product.name.toLowerCase();
        const categoryName = categories.find(c => c.id === product.category_id)?.name || '';
        const catLower = categoryName.toLowerCase();

        if (nameLower.includes('tacos') || catLower.includes('tacos')) return 'tacos';
        if (nameLower.includes('burger') || catLower.includes('burger')) return 'burger';
        if (nameLower.includes('sandwich') || nameLower.includes('panini') || nameLower.includes('wrap') || catLower.includes('sandwich') || catLower.includes('panini')) return 'sandwich';
        if (nameLower.includes('thé') || nameLower.includes('tea') || nameLower.includes('café') || nameLower.includes('coffee') || nameLower.includes('jus') || nameLower.includes('boisson') || catLower.includes('boisson') || catLower.includes('boissons') || catLower.includes('drinks')) return 'drink';
        return 'generic';
    };

    const handleConfirmCustomization = () => {
        if (!customizerProduct) return;
        
        const type = getProductType(customizerProduct);
        const parts = [];
        
        if (type !== 'drink' && selectedSauces.length > 0) {
            parts.push(`Sauces: ${selectedSauces.join(', ')}`);
        }
        
        if (selectedOption) {
            const prodNameLower = customizerProduct.name.toLowerCase();
            const isCoffee = prodNameLower.includes('café') || prodNameLower.includes('cafe') || prodNameLower.includes('coffee');
            
            if (type === 'tacos') parts.push(`Viande: ${selectedOption}`);
            else if (type === 'burger') parts.push(`Format: ${selectedOption}`);
            else if (type === 'sandwich') parts.push(`Pain: ${selectedOption}`);
            else if (type === 'drink') {
                if (isCoffee) parts.push(`Type: ${selectedOption}`);
                else parts.push(`Sucre: ${selectedOption}`);
            }
            else parts.push(`Option: ${selectedOption}`);
        }
        
        if (selectedSugar) {
            parts.push(`Sucre: ${selectedSugar}`);
        }
        
        if (type === 'drink' && selectedTemp) {
            parts.push(`Temp: ${selectedTemp}`);
        }
        
        if (selectedExtras.length > 0) {
            parts.push(`Extras: ${selectedExtras.join(', ')}`);
        }
        
        if (customNote.trim()) {
            parts.push(`Notes: ${customNote.trim()}`);
        }
        
        const customizationString = parts.join(' | ');
        addToCart(customizerProduct, customizationString);
        setCustomizerOpen(false);
        setCustomizerProduct(null);
    };

    const addToCart = (product, customizations = null) => {
        if (customizations === null && isCustomizable(product)) {
            setCustomizerProduct(product);
            setSelectedSauces([]);
            setSelectedOption('');
            setSelectedTemp('');
            setSelectedSugar('');
            setSelectedExtras([]);
            setCustomNote('');
            setCustomizerOpen(true);
            return;
        }

        const itemNotes = customizations || '';
        const existing = cart.find(item => item.product_id === product.id && item.notes === itemNotes && !item.existing);
        
        if (existing) {
            setCart(cart.map(item =>
                (item.product_id === product.id && item.notes === itemNotes && !item.existing) ? { ...item, quantity: item.quantity + 1 } : item
>>>>>>> fec5016
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                quantity: 1,
<<<<<<< HEAD
                notes: '',
                modifiers: currentMod,
=======
                notes: itemNotes,
>>>>>>> fec5016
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
<<<<<<< HEAD
        const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
=======
        const matchesCategory = (selectedCategory && selectedCategory !== 'transactions') 
            ? Number(p.category_id) === Number(selectedCategory) 
            : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
>>>>>>> fec5016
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
<<<<<<< HEAD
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
=======
        <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
            {/* Left Sidebar: Categories & Products */}
            <div className="flex w-full lg:w-3/4 flex-col border-r border-slate-200 dark:border-slate-800 transition-colors duration-300 bg-white dark:bg-slate-950">
                {/* Horizontal zellij chain pattern at the very top */}
                <div className="h-2 bg-zellij w-full shrink-0" />
                
                {/* Header Section */}
                <div className="flex h-20 items-center justify-between bg-white dark:bg-slate-900 px-6 shadow-sm border-b border-slate-100 dark:border-slate-800 z-10 gap-4 shrink-0">
                    {/* Left: Pill Search Input */}
                    <div className="relative w-72">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Rechercher un plat..."
                            className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-xs rounded-full py-2.5 pl-10 pr-4 focus:outline-none placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:ring-1 focus:ring-[#005CA9]/30 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Right: Resto Tetouan Logo & Tools */}
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end select-none">
                            <h1 className="font-serif text-[#005CA9] text-base font-black tracking-widest leading-none">
                                RESTO TETOUAN
                            </h1>
                            <span className="text-[8px] uppercase font-bold tracking-widest text-[#007A53] mt-1 select-none">Gastronomie Traditionnelle</span>
                        </div>

                        {/* Control Buttons */}
                        <div className="flex items-center gap-3 text-slate-500 relative">
                            
                            {/* Notification Bell with ready badge count */}
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                                    className={`p-2 rounded-xl transition-all border ${
                                        notificationsOpen 
                                            ? 'bg-[#005CA9]/10 text-[#005CA9] border-[#005CA9]/30'
                                            : 'bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-800'
                                    }`}
                                    title="Suivi des commandes"
                                >
                                    <Bell size={18} />
                                    {activeOrders.filter(o => o.status === 'READY').length > 0 && (
                                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border border-white animate-pulse">
                                            {activeOrders.filter(o => o.status === 'READY').length}
                                        </span>
                                    )}
                                </button>

                                {/* Notifications Dropdown Panel */}
                                {notificationsOpen && (
                                    <div className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-900 rounded-[1.5rem] border-2 border-slate-200 dark:border-slate-800 shadow-xl z-50 overflow-hidden animate-slide-down">
                                        {/* Accent Header */}
                                        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-850/50 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-[#005CA9] dark:text-white">
                                                Suivi Commandes ({activeOrders.length})
                                            </span>
                                            <button 
                                                type="button" 
                                                onClick={() => setNotificationsOpen(false)}
                                                className="text-[10px] text-slate-400 font-bold hover:text-slate-600"
                                            >
                                                Fermer
                                            </button>
                                        </div>
                                        {/* List */}
                                        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850 scrollbar-thin">
                                            {activeOrders.length === 0 ? (
                                                <p className="p-6 text-center text-xs font-semibold text-slate-400 italic">Aucune commande active.</p>
                                            ) : (
                                                activeOrders.map(order => (
                                                    <div key={order.id} className="p-3.5 flex flex-col gap-2 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p className="text-xs font-bold text-slate-800 dark:text-gray-200">
                                                                    Commande #{order.id}
                                                                </p>
                                                                <p className="text-[10px] text-slate-450 font-bold uppercase mt-0.5">
                                                                    {order.table_number ? `Table ${order.table_number}` : 'A Emporter'}
                                                                </p>
                                                            </div>
                                                            
                                                            {/* Status Badge */}
                                                            {order.status === 'READY' ? (
                                                                <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-[#007A53] border border-emerald-200/50 uppercase tracking-wider animate-pulse">
                                                                    Prêt ! 🔔
                                                                </span>
                                                            ) : order.status === 'PREPARING' ? (
                                                                <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-blue-50 dark:bg-blue-950/40 text-blue-500 border border-blue-200/50 uppercase tracking-wider">
                                                                    Préparation
                                                                </span>
                                                            ) : order.status === 'SERVED' ? (
                                                                <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-[#007A53] border border-emerald-200/50 uppercase tracking-wider">
                                                                    Servi
                                                                </span>
                                                            ) : (
                                                                <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-slate-50 dark:bg-slate-850 text-slate-400 border border-slate-200 dark:border-slate-700 uppercase tracking-wider">
                                                                    En Cuisine
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Quick Actions inside Dropdown */}
                                                        {order.status === 'READY' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    handleMarkAsServed(order.id);
                                                                    setNotificationsOpen(false);
                                                                }}
                                                                className="w-full py-1.5 bg-[#007A53] hover:bg-opacity-95 text-white text-[9px] font-black uppercase tracking-wider rounded-lg transition-all"
                                                            >
                                                                Marquer comme SERVI
                                                            </button>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Settings Gear Button */}
                            <button
                                type="button"
                                onClick={() => setSettingsOpen(true)}
                                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-[#005CA9] transition-all border border-slate-100 dark:border-slate-800"
                                title="Paramètres"
                            >
                                <Settings size={18} />
                            </button>

                            {/* Dark Mode Toggle */}
                            <div className="bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-100 dark:border-slate-800">
                                <ThemeToggle />
                            </div>

                            {/* Logout button */}
                            <button
                                type="button"
                                onClick={() => setShowLogoutModal(true)}
                                className="p-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-500 transition-all border border-red-100 dark:border-red-950/30"
                                title="Se Déconnecter"
                            >
                                <LogOut size={18} />
                            </button>
>>>>>>> fec5016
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
                </div>

<<<<<<< HEAD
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
=======
                {/* Sub-Header bar for Table/Waiter/Order-Type Selectors */}
                <div className="px-6 py-2.5 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-4 z-10 shrink-0 select-none">
                    {/* Order Type Toggle */}
                    <div className="flex bg-white dark:bg-slate-850 rounded-full p-1 border border-slate-200 dark:border-slate-850 overflow-hidden shadow-sm">
                        <button
                            onClick={() => { setOrderType('dine-in'); setTableNumber(''); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                            className={`flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${orderType === 'dine-in' ? 'bg-[#005CA9] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-[#005CA9]'}`}
                        >
                            <Utensils size={12} /> Sur Place
                        </button>
                        <button
                            onClick={() => { setOrderType('takeaway'); setTableNumber('A Emporter'); setCart(cart.filter(i => !i.existing)); setActiveOrderId(null); setPendingActiveOrder(null); }}
                            className={`flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${orderType === 'takeaway' ? 'bg-[#007A53] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-[#007A53]'}`}
                        >
                            <ShoppingBag size={12} /> A Emporter
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Table Selector */}
                        {orderType === 'dine-in' && (
                            <div className="flex items-center gap-2 bg-white dark:bg-slate-850 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-750 shadow-sm transition-colors">
                                <span className="text-[10px] font-black text-[#005CA9] uppercase tracking-wider">Table:</span>
                                <button
                                    onClick={openTableSelector}
                                    className="px-2 text-xs font-black text-[#007A53] hover:text-[#005CA9] transition-colors uppercase tracking-widest min-w-[60px] text-left"
                                >
                                    {tableNumber ? `T-${tableNumber}` : 'CHOISIR'}
                                </button>
                            </div>
                        )}

                        {/* Waiter Selector */}
                        {(user?.role === 'cashier' || user?.role === 'admin') && (
                            <div className="flex items-center gap-2 bg-white dark:bg-slate-850 px-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-750 shadow-sm transition-colors">
                                <span className="text-[10px] font-black text-[#005CA9] uppercase tracking-wider">Serveur:</span>
                                <select
                                    className="bg-transparent text-xs font-black text-[#007A53] dark:text-[#007A53] focus:outline-none cursor-pointer"
>>>>>>> fec5016
                                    value={selectedWaiter}
                                    onChange={(e) => setSelectedWaiter(e.target.value)}
                                >
                                    <option value="">(Moi-même)</option>
<<<<<<< HEAD
                                    {waiters.map(w => <option key={w.id} value={w.id}>{w.username}</option>)}
=======
                                    {waiters.map(w => (
                                        <option key={w.id} value={w.id}>{w.username}</option>
                                    ))}
>>>>>>> fec5016
                                </select>
                            </div>
                        )}
                    </div>
                </div>

<<<<<<< HEAD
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
=======
                <div className="flex-1 overflow-hidden flex flex-col bg-white dark:bg-slate-950 transition-colors duration-300">
                    {/* Categories Bar */}
                    <div className="p-4 md:p-6 pb-2 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 overflow-x-auto no-scrollbar transition-colors select-none">
                        <div className="flex gap-4 pb-1 min-w-max px-2">
                            <button
                                onClick={() => setSelectedCategory(null)}
                                className={`group px-6 py-4.5 rounded-[1.75rem] font-sans font-black text-xs uppercase tracking-widest transition-all duration-300 transform active:scale-95 flex flex-col items-center justify-center gap-2 min-w-[100px] border-2 shadow-sm cursor-pointer ${
                                    selectedCategory === null
                                        ? 'bg-[#005CA9] border-[#005CA9] text-white shadow-lg shadow-[#005CA9]/30 translate-y-[-2px]'
                                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#005CA9] hover:border-[#005CA9]/30'
                                }`}
                            >
                                <ZellijAllIcon active={selectedCategory === null} />
                                <span className="text-[9px] font-black tracking-widest mt-1">Tout</span>
                            </button>
                            
                            {categories.map(cat => {
                                const isSel = selectedCategory !== null && String(selectedCategory) === String(cat.id);
                                return (
                                    <button
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`group px-6 py-4.5 rounded-[1.75rem] font-sans font-black text-xs uppercase tracking-widest transition-all duration-300 transform active:scale-95 flex flex-col items-center justify-center gap-2 min-w-[100px] border-2 shadow-sm cursor-pointer ${
                                            isSel
                                                ? 'bg-[#007A53] border-[#007A53] text-white shadow-lg shadow-[#007A53]/30 translate-y-[-2px]'
                                                : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-[#007A53] hover:border-[#007A53]/30'
                                        }`}
                                    >
                                        {getCategoryIconComponent(cat.name, isSel)}
                                        <span className="text-[9px] font-black tracking-widest mt-1 whitespace-nowrap">{cat.name}</span>
                                    </button>
                                );
                            })}

                            <button
                                onClick={() => setSelectedCategory('transactions')}
                                className={`group px-6 py-4.5 rounded-[1.75rem] font-sans font-black text-xs uppercase tracking-widest transition-all duration-300 transform active:scale-95 flex flex-col items-center justify-center gap-2 min-w-[100px] border-2 shadow-sm cursor-pointer ${
                                    selectedCategory === 'transactions'
                                        ? 'bg-[#d97706] border-[#d97706] text-white shadow-lg shadow-amber-600/30 translate-y-[-2px]'
                                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-amber-600 hover:border-amber-500/30'
                                }`}
                            >
                                <TransactionsIcon active={selectedCategory === 'transactions'} />
                                <span className="text-[9px] font-black tracking-widest mt-1">Transactions</span>
                            </button>
                        </div>
                        {/* Bottom zellij border line to match the second screenshot perfectly */}
                        <div className="h-2.5 w-full bg-zellij mt-4 rounded-full opacity-95 shadow-inner" />
>>>>>>> fec5016
                    </div>
                </div>

<<<<<<< HEAD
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
=======
                    {/* Product Viewport Container with Moorish Tile Watermark */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-16 no-scrollbar relative w-full mb-20 lg:mb-0 bg-moroccan-watermark dark:bg-none dark:bg-slate-950 select-none">
                        {selectedCategory === 'transactions' ? (
                            <div className="space-y-6 max-w-7xl mx-auto pt-4 animate-fade-in">
                                {/* Transactions Header & Stats bar */}
                                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border-2 border-slate-200 dark:border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <h2 className="font-serif text-2xl font-black text-[#005CA9] dark:text-white uppercase tracking-wider">
                                            Journal des Transactions
                                        </h2>
                                        <p className="text-xs font-bold text-slate-450 mt-1 uppercase tracking-widest">
                                            Suivi en temps réel des commandes du restaurant
                                        </p>
                                    </div>
                                    
                                    {/* Stats grid */}
                                    <div className="grid grid-cols-3 gap-4 shrink-0">
                                        <div className="bg-[#005CA9]/5 p-3 rounded-2xl border border-[#005CA9]/10 text-center">
                                            <span className="block text-lg font-black text-[#005CA9]">
                                                {allOrdersList.filter(o => ['SENT_TO_KITCHEN', 'PREPARING'].includes(o.status)).length}
                                            </span>
                                            <span className="text-[9px] uppercase font-bold text-slate-500">En cuisine</span>
                                        </div>
                                        <div className="bg-emerald-500/5 p-3 rounded-2xl border border-emerald-500/10 text-center">
                                            <span className="block text-lg font-black text-[#007A53] animate-pulse">
                                                {allOrdersList.filter(o => o.status === 'READY').length}
                                            </span>
                                            <span className="text-[9px] uppercase font-bold text-slate-500">Prêtes</span>
                                        </div>
                                        <div className="bg-amber-500/5 p-3 rounded-2xl border border-amber-500/10 text-center">
                                            <span className="block text-lg font-black text-amber-600">
                                                {allOrdersList.filter(o => o.status === 'SERVED' || o.status === 'COMPLETED').length}
                                            </span>
                                            <span className="text-[9px] uppercase font-bold text-slate-500">Servies</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Filters & Search Toolbar */}
                                <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    {/* Status filter buttons */}
                                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                                        {[
                                            { id: 'ALL', label: 'Toutes' },
                                            { id: 'SENT_TO_KITCHEN', label: 'En Cuisine' },
                                            { id: 'READY', label: 'Prêtes' },
                                            { id: 'SERVED', label: 'Servies' },
                                            { id: 'COMPLETED', label: 'Payées' }
                                        ].map(f => (
                                            <button
                                                type="button"
                                                key={f.id}
                                                onClick={() => setTxStatusFilter(f.id)}
                                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                                                    txStatusFilter === f.id
                                                        ? 'bg-[#005CA9] text-white shadow-md'
                                                        : 'bg-white dark:bg-slate-800 text-slate-650 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Search input */}
                                    <div className="relative w-full sm:w-72">
                                        <input
                                            type="text"
                                            placeholder="Rechercher #ID, Table, Serveur..."
                                            value={txSearchQuery}
                                            onChange={(e) => setTxSearchQuery(e.target.value)}
                                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-850 text-xs font-semibold focus:outline-none focus:border-[#005CA9] dark:focus:border-[#005CA9] dark:text-white transition-all shadow-inner"
                                        />
                                        <div className="absolute left-3 top-3.5 w-4 h-4 text-slate-450 flex items-center justify-center">
                                            <Search size={14} />
                                        </div>
                                    </div>
                                </div>

                                {/* Orders Cards Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
                                    {(() => {
                                        let list = [...allOrdersList];
                                        
                                        // Status filter
                                        if (txStatusFilter !== 'ALL') {
                                            if (txStatusFilter === 'COMPLETED') {
                                                list = list.filter(o => o.status === 'COMPLETED');
                                            } else if (txStatusFilter === 'SENT_TO_KITCHEN') {
                                                list = list.filter(o => o.status === 'SENT_TO_KITCHEN' || o.status === 'PREPARING');
                                            } else {
                                                list = list.filter(o => o.status === txStatusFilter);
                                            }
                                        }

                                        // Search query filter
                                        if (txSearchQuery.trim()) {
                                            const query = txSearchQuery.toLowerCase().trim();
                                            list = list.filter(o => 
                                                o.id.toString().includes(query) ||
                                                (o.table_number && o.table_number.toLowerCase().includes(query)) ||
                                                (o.User?.username && o.User.username.toLowerCase().includes(query))
                                            );
                                        }

                                        if (list.length === 0) {
                                            return (
                                                <div className="col-span-full py-16 text-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                                                    <p className="text-sm font-bold text-slate-400 italic">
                                                        Aucune transaction trouvée.
                                                    </p>
                                                </div>
                                            );
                                        }

                                        return list.map(order => (
                                            <div 
                                                key={order.id} 
                                                className="group bg-white dark:bg-slate-900 rounded-[2rem] border-2 border-slate-200 dark:border-slate-800 hover:border-[#005CA9]/60 dark:hover:border-[#005CA9]/60 p-5 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
                                            >
                                                {/* Card Accent Top Arch Background */}
                                                <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-slate-50 dark:from-slate-850 to-transparent flex items-center justify-between px-6 z-0">
                                                    <div className="h-1 w-full bg-zellij absolute top-0 left-0 right-0" />
                                                </div>

                                                <div className="relative z-10 pt-2 flex-1 flex flex-col justify-between">
                                                    {/* Card Header Info */}
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <h3 className="font-serif text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                                                                    Commande #{order.id}
                                                                </h3>
                                                                {order.status === 'READY' && (
                                                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                                                )}
                                                            </div>
                                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#005CA9] mt-0.5 block">
                                                                {order.table_number ? `🍽️ Table ${order.table_number}` : '🛍️ À Emporter'}
                                                            </span>
                                                        </div>

                                                        {/* Status Badge */}
                                                        {order.status === 'READY' ? (
                                                            <span className="px-3 py-1 rounded-full text-[8px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-[#007A53] border border-emerald-200 dark:border-emerald-900/30 uppercase tracking-widest animate-pulse shadow-sm">
                                                                Prêt ! 🔔
                                                            </span>
                                                        ) : order.status === 'PREPARING' || order.status === 'SENT_TO_KITCHEN' ? (
                                                            <span className="px-3 py-1 rounded-full text-[8px] font-black bg-blue-50 dark:bg-blue-950/40 text-[#005CA9] border border-blue-200 dark:border-blue-900/30 uppercase tracking-widest flex items-center gap-1">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-[#005CA9] animate-bounce" /> Cuisine
                                                            </span>
                                                        ) : order.status === 'SERVED' ? (
                                                            <span className="px-3 py-1 rounded-full text-[8px] font-black bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-200 dark:border-emerald-900/30 uppercase tracking-widest">
                                                                Servi
                                                            </span>
                                                        ) : (
                                                            <span className="px-3 py-1 rounded-full text-[8px] font-black bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 uppercase tracking-widest">
                                                                Complétée
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Items list */}
                                                    <div className="border-t border-slate-150 dark:border-slate-800 py-3 space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
                                                        {order.OrderItems?.map((item, idx) => (
                                                            <div key={idx} className="text-xs font-semibold text-slate-750 dark:text-slate-350">
                                                                <div className="flex justify-between">
                                                                    <span>
                                                                        <span className="font-bold text-[#005CA9]">{item.quantity}x</span> {item.Product?.name}
                                                                    </span>
                                                                    <span className="font-bold text-slate-550 dark:text-slate-400">{parseFloat(item.price_at_time || item.price || 0).toFixed(2)} MAD</span>
                                                                </div>
                                                                {item.notes && (
                                                                    <p className="text-[10px] text-amber-600 dark:text-amber-500 italic mt-0.5 bg-amber-500/5 px-2 py-0.5 rounded-md border border-amber-500/10">
                                                                        ↳ {item.notes}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* Total and Meta */}
                                                    <div className="border-t border-slate-150 dark:border-slate-800 pt-3 flex justify-between items-center mb-4">
                                                        <div>
                                                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block">
                                                                {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • par {order.User?.username || 'Serveur'}
                                                            </span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-sm font-black text-[#007A53] dark:text-[#007A53] tracking-tight block">
                                                                {parseFloat(order.total_amount).toFixed(2)} MAD
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Premium Card Actions */}
                                                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-150 dark:border-slate-800 relative z-10">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setReceiptData({
                                                                orderId: order.id,
                                                                cart: order.OrderItems.map(item => ({
                                                                    product_id: item.product_id,
                                                                    name: item.Product?.name || 'Produit',
                                                                    price: parseFloat(item.price_at_time || item.price || 0),
                                                                    quantity: item.quantity,
                                                                    notes: item.notes
                                                                })),
                                                                tableNumber: order.table_number || '',
                                                                paymentMethod: order.status === 'COMPLETED' ? 'Carte' : 'Espèces',
                                                                total: parseFloat(order.total_amount)
                                                            });
                                                            setShowReceipt(true);
                                                        }}
                                                        className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                                                    >
                                                        <Printer size={12} />
                                                        Reçu
                                                    </button>
                                                    
                                                    {order.status === 'READY' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleMarkAsServed(order.id)}
                                                            className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/20"
                                                        >
                                                            Servir
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleLoadOrder(order)}
                                                            className="py-2.5 rounded-xl bg-[#005CA9] hover:bg-[#007FCD] text-white text-[10px] font-black uppercase tracking-wider active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-[#005CA9]/20"
                                                        >
                                                            Modifier
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ));
                                    })()}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8 md:gap-10 pt-4">
                                {filteredProducts.map(product => (
                                    <div
                                        key={product.id}
                                        onClick={() => addToCart(product)}
                                        className="group relative cursor-pointer flex flex-col rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 pt-16 transition-all duration-300 hover:border-[#005CA9]/70 dark:hover:border-[#005CA9] hover:shadow-xl active:scale-98 shadow-md mt-10 w-full text-center"
                                    >
                                        {/* Traditional Moorish Arch Backdrop Accent */}
                                        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#e0eff9]/50 dark:from-[#005CA9]/10 to-transparent flex items-center justify-center rounded-t-[1.375rem] overflow-hidden z-0">
                                            <svg className="w-full h-full text-[#005CA9]/15" viewBox="0 0 100 40" preserveAspectRatio="none">
                                                <path d="M0,40 C30,40 40,0 50,0 C60,0 70,40 100,40 Z" fill="currentColor"/>
                                            </svg>
                                        </div>

                                        {/* Overlapping circular food thumbnail */}
                                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-lg bg-white dark:bg-slate-900 flex items-center justify-center z-10 transition-transform duration-300 group-hover:scale-105">
                                            {product.image_url ? (
                                                <img
                                                    src={getImageUrl(product.image_url)}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center w-full h-full bg-slate-50 dark:bg-slate-800 text-[#005CA9]/40">
                                                    <svg className="w-12 h-12" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M8 48 C8 44, 16 42, 32 42 C48 42, 56 44, 56 48 C56 52, 48 54, 32 54 C16 54, 8 52, 8 48 Z" />
                                                        <path d="M14 43 L32 16 L50 43" />
                                                        <circle cx="32" cy="12" r="3" />
                                                        <path d="M28 6 Q30 8 28 10" opacity="0.6" />
                                                        <path d="M34 6 Q36 8 34 10" opacity="0.6" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>

                                        {/* Item Content details */}
                                        <div className="flex-1 flex flex-col items-center z-10 relative mt-4">
                                            <h3 className="font-sans font-black text-sm text-slate-800 dark:text-slate-100 line-clamp-1 mb-1 transition-colors group-hover:text-[#005CA9] uppercase tracking-tight">
                                                {product.name}
                                            </h3>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold italic line-clamp-2 h-7 mb-4 max-w-[190px] leading-tight">
                                                {product.description || "Spécialités de Tétouan mijotées aux épices locales."}
                                            </p>

                                            {/* Lighter, brighter Price tag */}
                                            <div className="text-xs font-black text-[#007A53] dark:text-[#007A53] mb-5 tracking-wider bg-slate-50 dark:bg-slate-800 px-3.5 py-1.5 rounded-full border-2 border-slate-200 dark:border-slate-700">
                                                {parseFloat(product.price).toFixed(2)} MAD
                                            </div>

                                            {/* Beautiful pill Ajouter button */}
                                            <div className="w-full mt-auto">
                                                <div
                                                    className="w-full bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#005CA9] font-black text-[9px] uppercase tracking-widest py-2.5 px-4 rounded-full flex items-center justify-between transition-all border-2 border-[#005CA9]/20 hover:border-[#005CA9] shadow-sm group-hover:shadow-md active:scale-95 select-none"
                                                >
                                                    <span className="pl-2">Ajouter</span>
                                                    <div className="w-6 h-6 bg-[#005CA9] rounded-full flex items-center justify-center text-white">
                                                        <Plus size={12} strokeWidth={4} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
>>>>>>> fec5016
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

<<<<<<< HEAD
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
=======
            {/* Right Sidebar: Cart */}
            <div className={`fixed lg:static top-0 right-0 h-full w-[85%] sm:w-96 lg:w-1/4 flex flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-40 transition-transform duration-300 transform ${showCartMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
                {/* Horizontal zellij chain pattern at the very top */}
                <div className="h-2 bg-zellij w-full shrink-0" />

                <div className="flex h-20 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 bg-slate-50 dark:bg-slate-900 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#005CA9]/10 p-2.5 rounded-full text-[#005CA9]">
                            <ShoppingCart size={18} />
                        </div>
                        <div>
                            <h2 className="text-xs font-serif font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Résumé de la Commande</h2>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{cart.length} Articles</p>
                            {activeOrderId && <span className="text-[9px] text-[#007A53] font-black animate-pulse uppercase tracking-wider">Commande #{activeOrderId}</span>}
>>>>>>> fec5016
                        </div>
                    </div>
                    {cart.length > 0 && (
                        <div className="flex items-center gap-2">
                            {activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id && (
<<<<<<< HEAD
                                <span className="text-[9px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full uppercase font-bold animate-pulse">
                                    Mode Ajout
=======
                                <span className="text-[9px] bg-yellow-100 text-yellow-600 px-2 py-0.5 rounded-full border border-yellow-300 font-bold uppercase tracking-wider">
                                    Lecture seule
>>>>>>> fec5016
                                </span>
                            )}
                            <button
                                onClick={() => setShowClearCartModal(true)}
<<<<<<< HEAD
                                className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 transition-all"
                            >
                                <Trash2 size={15} />
=======
                                className="bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 p-2 rounded-full text-red-650 dark:text-red-400 transition-colors border border-red-200 dark:border-red-900/30"
                            >
                                <Trash2 size={14} />
>>>>>>> fec5016
                            </button>
                        </div>
                    )}
                </div>

<<<<<<< HEAD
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
=======
                <div className="flex-1 overflow-y-auto p-5 no-scrollbar space-y-4 dark:bg-slate-950">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-slate-300 dark:text-slate-700 space-y-6">
                            <ShoppingCart size={64} strokeWidth={1} />
                            <p className="font-serif font-black text-xs uppercase tracking-widest text-slate-400 dark:text-slate-650">Votre Panier est Vide</p>
                        </div>
                    ) : (
                        cart.map((item, index) => {
                            const prod = products.find(p => p.id === item.product_id);
                            const imageUrl = prod?.image_url;

                            return (
                                <div key={index} className={`flex gap-3 rounded-2xl border p-4 transition-all duration-300 ${item.existing ? 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/50 opacity-75' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#005CA9]/30 shadow-sm'}`}>
                                    {/* Circular item image on left */}
                                    <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm shrink-0 bg-slate-50 dark:bg-slate-850 flex items-center justify-center">
                                        {imageUrl ? (
                                            <img
                                                src={getImageUrl(imageUrl)}
                                                alt={item.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <svg className="w-7 h-7 text-[#005CA9]/40" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M8 48 C8 44, 16 42, 32 42 C48 42, 56 44, 56 48 C56 52, 48 54, 32 54 C16 54, 8 52, 8 48 Z" />
                                                <path d="M14 43 L32 16 L50 43" />
                                                <circle cx="32" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Middle info */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                                        <div>
                                            <h4 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-tight truncate leading-snug">
                                                {item.name}
                                            </h4>
                                            {item.notes && (
                                                <p className="text-[10px] font-medium text-[#007A53] dark:text-emerald-400 leading-normal mt-1 border-l-2 border-emerald-500/30 pl-2 bg-emerald-50/20 dark:bg-emerald-950/10 py-0.5 rounded-r">
                                                    {item.notes}
                                                </p>
                                            )}
                                            {item.existing && (
                                                <span className="inline-block text-[8px] font-black text-white bg-[#005CA9] px-1.5 py-0.5 rounded-full uppercase tracking-widest mt-0.5 scale-90 origin-left">
                                                    Cuisine
                                                </span>
                                            )}
                                        </div>

                                        {/* Styled Quantity Pill */}
                                        <div className="flex items-center gap-1.5 mt-1.5 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 w-max select-none">
                                            <span className="text-[8px] uppercase font-bold text-slate-500">Qté</span>
                                            {!item.existing ? (
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => updateQuantity(item.product_id, -1, item.existing)} className="text-slate-650 dark:text-slate-400 hover:text-[#005CA9] font-black text-[10px]"><Minus size={10} /></button>
                                                    <span className="text-[10px] font-black text-slate-800 dark:text-slate-100 min-w-[12px] text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.product_id, 1, item.existing)} className="text-slate-650 dark:text-slate-400 hover:text-[#005CA9] font-black text-[10px]"><Plus size={10} /></button>
                                                </div>
                                            ) : (
                                                <span className="text-[10px] font-black text-slate-800 dark:text-slate-100">{item.quantity}</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Price tag on right */}
                                    <div className="text-right flex flex-col justify-between shrink-0 pl-2">
                                        <span className="font-black text-xs text-slate-800 dark:text-slate-100 tracking-tight">
                                            {(item.price * item.quantity).toFixed(2)}
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-450 uppercase tracking-widest">MAD</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer Totals */}
                <div className="bg-white dark:bg-slate-900 border-t border-slate-250 dark:border-slate-800 p-6 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] z-20 transition-all shrink-0">
                    <div className="space-y-2 mb-5">
                        <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
>>>>>>> fec5016
                            <span>Sous-total</span>
                            <span className="font-black">{subtotal.toFixed(2)} MAD</span>
                        </div>
<<<<<<< HEAD
                        <div className="flex justify-between items-end border-t border-light-border dark:border-white/5 pt-3">
                            <span className="text-sm font-black text-light-text dark:text-white uppercase tracking-widest">Total</span>
                            <span className="text-4xl font-black leading-none text-brand">
                                {total.toFixed(0)}<span className="text-lg text-light-muted dark:text-white/30 font-bold ml-1">MAD</span>
=======
                        <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pb-2">
                            <span>TVA (10%)</span>
                            <span className="font-black">{(subtotal * 0.1).toFixed(2)} MAD</span>
                        </div>
                        <div className="flex justify-between items-end border-t border-dashed border-slate-200 dark:border-slate-800 pt-3">
                            <span className="text-xs font-serif font-black text-slate-850 dark:text-slate-100 uppercase tracking-widest">Total</span>
                            <span className="text-2xl font-black text-[#007A53] dark:text-[#007A53] leading-none tracking-tight">
                                {(subtotal * 1.1).toFixed(0)} <span className="text-[10px] text-slate-500 font-bold tracking-wider">MAD</span>
>>>>>>> fec5016
                            </span>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-[1fr_2fr] gap-3">
                        {/* Cuisine button */}
                        <button
                            onClick={handleSendToKitchen}
                            disabled={cart.length === 0 || cart.every(i => i.existing)}
<<<<<<< HEAD
                            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-3.5 border border-white/8 text-white/30 hover:bg-success/10 hover:border-success/30 hover:text-success transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                            style={{ background: 'rgba(255,255,255,0.03)' }}
                        >
                            <ChefHat size={19} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Cuisine</span>
=======
                            className="flex flex-col items-center justify-center gap-1 rounded-2xl py-3 bg-[#005CA9]/5 dark:bg-[#005CA9]/10 text-[#005CA9] border border-[#005CA9]/15 dark:border-[#005CA9]/25 hover:bg-[#005CA9]/10 hover:text-[#004a8a] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChefHat size={16} />
                            <span className="text-[8px] font-black uppercase tracking-widest">Cuisine</span>
>>>>>>> fec5016
                        </button>

                        {/* Invoice / Payment button */}
                        <button
                            onClick={hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? initiateCheckout : handlePaymentRequest}
<<<<<<< HEAD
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
=======
                            disabled={cart.length === 0 || (activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id) || (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))}
                            className={`flex items-center justify-center gap-2 rounded-2xl py-3 font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none ${(activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-300 dark:border-slate-700'
                                : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                    ? 'bg-red-500 text-white shadow-md cursor-not-allowed animate-pulse'
                                    : 'bg-[#005CA9] hover:bg-[#004a8a] text-white shadow-md hover:shadow-lg'
                                }`}
                        >
                            <span className="text-[9px] uppercase tracking-widest text-center flex-1 pl-2">
>>>>>>> fec5016
                                {(activeOrderId && pendingActiveOrder && user?.role === 'waiter' && pendingActiveOrder.user_id !== user.id)
                                    ? 'Lecture seule'
                                    : (pendingActiveOrder?.status === 'READY_FOR_PAYMENT' && !hasPermission(PERMISSIONS.PROCESS_PAYMENTS))
                                        ? 'Paiement en attente'
<<<<<<< HEAD
                                        : hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? 'Payer' : 'Demander Facture'}
                            </span>
=======
                                        : (hasPermission(PERMISSIONS.PROCESS_PAYMENTS) ? 'Encaisser' : "Demander l'addition")}
                            </span>
                            <div className="bg-white/10 p-1.5 rounded-lg mr-2 hidden sm:block">
                                <Printer size={12} />
                            </div>
>>>>>>> fec5016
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
                tableNumber={orderType === 'takeaway' ? 'A Emporter' : tableNumber}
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
<<<<<<< HEAD
                className="lg:hidden fixed bottom-24 right-4 z-50 bg-gradient-to-br from-[#FF6B2B] to-amber-500 text-white p-4 rounded-2xl shadow-2xl shadow-[#FF6B2B]/40 active:scale-90 transition-transform"
=======
                className="lg:hidden fixed bottom-24 lg:bottom-6 right-4 lg:right-6 z-50 bg-[#005CA9] text-white p-4 rounded-full shadow-[0_0_20px_rgba(0,92,169,0.4)] transition-transform active:scale-90"
>>>>>>> fec5016
            >
                <div className="relative">
                    <ShoppingCart size={22} />
                    {cart.length > 0 && (
<<<<<<< HEAD
                        <span className="absolute -top-3 -right-3 bg-white text-[#FF6B2B] text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#FF6B2B]">
=======
                        <span className="absolute -top-3 -right-3 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#005CA9]">
>>>>>>> fec5016
                            {cart.reduce((sum, item) => sum + item.quantity, 0)}
                        </span>
                    )}
                </div>
            </button>

            {/* Customization Modal */}
            {customizerOpen && customizerProduct && (() => {
                const type = getProductType(customizerProduct);
                const prodName = customizerProduct.name.toLowerCase();
                
                // Determine meat options dynamically
                let meatOptions = ['Poulet Mariné', 'Poulet Crispy', 'Viande Hachée', 'Mixte'];
                if (type === 'tacos') {
                    if (prodName.includes('poulet')) {
                        meatOptions = ['Poulet Mariné', 'Poulet Crispy', 'Mixte Poulet/Kefta'];
                    } else if (prodName.includes('viande') || prodName.includes('kefta')) {
                        meatOptions = ['Kefta Traditionnelle', 'Viande Hachée Épicée'];
                    }
                }
                
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2rem] border-2 border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
                            {/* Top Zellij Accent Line */}
                            <div className="h-3 bg-zellij"></div>

                            {/* Product Banner Image */}
                            <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800 shrink-0 overflow-hidden">
                                {customizerProduct.image_url ? (
                                    <img
                                        src={getImageUrl(customizerProduct.image_url)}
                                        alt={customizerProduct.name}
                                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center w-full h-full bg-[#005CA9]/10 text-[#005CA9]/40">
                                        <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M8 48 C8 44, 16 42, 32 42 C48 42, 56 44, 56 48 C56 52, 48 54, 32 54 C16 54, 8 52, 8 48 Z" />
                                            <path d="M14 43 L32 16 L50 43" />
                                            <circle cx="32" cy="12" r="3" />
                                        </svg>
                                    </div>
                                )}
                                {/* Moroccan Arch Design Overlay at bottom of image */}
                                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-white dark:from-slate-900 to-transparent" />
                            </div>

                            {/* Modal Header */}
                            <div className="px-6 pb-4 pt-2 border-b border-slate-100 dark:border-slate-850 shrink-0">
                                <h3 className="text-lg font-serif font-black uppercase tracking-widest text-[#005CA9] dark:text-white leading-tight">
                                    {customizerProduct.name}
                                </h3>
                                <p className="text-xs text-[#007A53] dark:text-emerald-400 font-bold uppercase tracking-widest mt-1">
                                    Personnalisation • {parseFloat(customizerProduct.price).toFixed(2)} MAD
                                </p>
                            </div>

                            {/* Modal Content / Options List */}
                            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 scrollbar-thin">
                                
                                {/* Sauces Stock List - NOT displayed for drinks */}
                                {type !== 'drink' && (
                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                            Sauces (Disponibles en Stock)
                                        </h4>
                                        {sauces.length === 0 ? (
                                            <p className="text-xs text-slate-400 font-semibold italic">Aucune sauce disponible.</p>
                                        ) : (
                                            <div className="flex flex-wrap gap-2">
                                                {sauces.map((sauce) => {
                                                    const isSelected = selectedSauces.includes(sauce.name);
                                                    return (
                                                        <button
                                                            key={sauce.id}
                                                            type="button"
                                                            onClick={() => {
                                                                if (isSelected) {
                                                                    setSelectedSauces(selectedSauces.filter(s => s !== sauce.name));
                                                                } else {
                                                                    setSelectedSauces([...selectedSauces, sauce.name]);
                                                                }
                                                            }}
                                                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-[#005CA9] text-white border-[#005CA9] shadow-md shadow-[#005CA9]/20'
                                                                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                            }`}
                                                        >
                                                            {sauce.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Tacos Meat Type selection */}
                                {type === 'tacos' && (
                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                            Type de Viande / Poulet
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {meatOptions.map((meat) => {
                                                const isSelected = selectedOption === meat;
                                                return (
                                                    <button
                                                        key={meat}
                                                        type="button"
                                                        onClick={() => setSelectedOption(meat)}
                                                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                            isSelected
                                                                ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                        }`}
                                                    >
                                                        {meat}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Burger Options selection */}
                                {type === 'burger' && (
                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                            Format du Burger
                                        </h4>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Simple Patty (1x)', 'Double Patty (2x)', 'Triple Patty (3x)'].map((opt) => {
                                                const isSelected = selectedOption === opt;
                                                return (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        onClick={() => setSelectedOption(opt)}
                                                        className={`px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                            isSelected
                                                                ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                        }`}
                                                    >
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Sandwich Options Selection */}
                                {type === 'sandwich' && (
                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                            Type de Pain
                                        </h4>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Pain Baguette', 'Pain Panini', 'Tortilla (Wrap)'].map((opt) => {
                                                const isSelected = selectedOption === opt;
                                                return (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        onClick={() => setSelectedOption(opt)}
                                                        className={`px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                            isSelected
                                                                ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                        }`}
                                                    >
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Drink Customization Options */}
                                {type === 'drink' && (() => {
                                    const isCoffee = prodName.includes('café') || prodName.includes('cafe') || prodName.includes('coffee') || prodName.includes('espresso');
                                    
                                    return (
                                        <>
                                            {isCoffee ? (
                                                <>
                                                    {/* Popular Moroccan Coffee Types */}
                                                    <div>
                                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                                            Type de Café (Marocain Populaire)
                                                        </h4>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {['Café Noir', 'Café au Lait (Nss-Nss)', 'Espresso (Normal)', 'Café Américain', 'Cortado'].map((opt) => {
                                                                const isSelected = selectedOption === opt;
                                                                return (
                                                                    <button
                                                                        key={opt}
                                                                        type="button"
                                                                        onClick={() => setSelectedOption(opt)}
                                                                        className={`px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                                            isSelected
                                                                                ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                                        }`}
                                                                    >
                                                                        {opt}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>

                                                    {/* Sugar level for Coffee */}
                                                    <div>
                                                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                                            Dosage du Sucre
                                                        </h4>
                                                        <div className="grid grid-cols-4 gap-2">
                                                            {['Sans Sucre', 'Peu Sucré', 'Normal', 'Sucré'].map((opt) => {
                                                                const isSelected = selectedSugar === opt;
                                                                return (
                                                                    <button
                                                                        key={opt}
                                                                        type="button"
                                                                        onClick={() => setSelectedSugar(opt)}
                                                                        className={`px-2 py-2.5 rounded-xl text-[9px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                                            isSelected
                                                                                ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                                        }`}
                                                                    >
                                                                        {opt}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                /* Standard Sugar Sweetness for Tea & other drinks */
                                                <div>
                                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                                        Dosage du Sucre
                                                    </h4>
                                                    <div className="grid grid-cols-4 gap-2">
                                                        {['Sans Sucre', 'Peu Sucré', 'Normal', 'Sucré'].map((opt) => {
                                                            const isSelected = selectedOption === opt;
                                                            return (
                                                                <button
                                                                    key={opt}
                                                                    type="button"
                                                                    onClick={() => setSelectedOption(opt)}
                                                                    className={`px-2 py-2.5 rounded-xl text-[9px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                                        isSelected
                                                                            ? 'bg-[#007A53] text-white border-[#007A53] shadow-md shadow-emerald-600/20'
                                                                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                                    }`}
                                                                >
                                                                    {opt}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Temperature selection */}
                                            <div>
                                                <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                                    Température
                                                </h4>
                                                <div className="grid grid-cols-3 gap-2">
                                                    {['Frais (Glaçons)', 'Sans Glaçons', 'Chaud (Thé/Café)'].map((opt) => {
                                                        const isSelected = selectedTemp === opt;
                                                        return (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                onClick={() => setSelectedTemp(opt)}
                                                                className={`px-3 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                                    isSelected
                                                                        ? 'bg-[#005CA9] text-white border-[#005CA9] shadow-md shadow-[#005CA9]/20'
                                                                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                                }`}
                                                            >
                                                                {opt}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </>
                                    );
                                })()}

                                {/* Dynamic Suppléments / Extras Cards */}
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-3">
                                        {type === 'drink' ? 'Ingrédients / Extras' : 'Suppléments (+ Extras)'}
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {(type === 'tacos'
                                            ? ['Double Viande', 'Fromage Fondu', 'Frites à l\'intérieur', 'Sauce Fromage Maison']
                                            : type === 'burger'
                                            ? ['Tranche Cheddar', 'Œuf au plat', 'Bacon de Dinde', 'Sans Oignons', 'Sans Tomates']
                                            : type === 'sandwich'
                                            ? ['Fromage Fondu', 'Frites', 'Sans Salade', 'Sans Tomates']
                                            : type === 'drink'
                                            ? ['Rondelle de Citron', 'Feuilles de Menthe', 'Gingembre Frais']
                                            : ['Double Portion', 'Fromage']
                                        ).map((extra) => {
                                            const isSelected = selectedExtras.includes(extra);
                                            return (
                                                <button
                                                    key={extra}
                                                    type="button"
                                                    onClick={() => {
                                                        if (isSelected) {
                                                            setSelectedExtras(selectedExtras.filter(e => e !== extra));
                                                        } else {
                                                            setSelectedExtras([...selectedExtras, extra]);
                                                        }
                                                    }}
                                                    className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 transform active:scale-95 hover:scale-[1.02] border text-center cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-[#005CA9] text-white border-[#005CA9] shadow-md shadow-[#005CA9]/20'
                                                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                                                    }`}
                                                >
                                                    {extra}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Custom Note input */}
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-gray-400 mb-2">
                                        Instructions Spéciales
                                    </h4>
                                    <textarea
                                        value={customNote}
                                        onChange={(e) => setCustomNote(e.target.value)}
                                        placeholder="Ex: bien chaud, pas trop sucré, sans oignons..."
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#005CA9]"
                                        rows="2"
                                    />
                                </div>

                            </div>

                            {/* Modal Footer Buttons */}
                            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-850 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCustomizerOpen(false);
                                        setCustomizerProduct(null);
                                    }}
                                    className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-gray-300 rounded-full font-black text-xs uppercase tracking-widest transition-all active:scale-95 text-center"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmCustomization}
                                    className="flex-1 px-4 py-3 bg-[#005CA9] hover:bg-opacity-95 text-white rounded-full font-black text-xs uppercase tracking-widest transition-all active:scale-95 text-center"
                                >
                                    Valider
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Settings Modal */}
            {settingsOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2rem] border-2 border-slate-200 dark:border-slate-800 shadow-2xl relative overflow-hidden flex flex-col">
                        {/* Top Zellij Accent Line */}
                        <div className="h-3 bg-zellij"></div>

                        {/* Modal Header */}
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-850">
                            <h3 className="text-xl font-serif font-black uppercase tracking-widest text-[#005CA9] dark:text-white flex items-center gap-2">
                                <Settings size={20} /> Paramètres POS
                            </h3>
                            <p className="text-xs text-[#007A53] dark:text-gray-400 font-bold uppercase tracking-widest mt-1">
                                Configuration locale & matériel
                            </p>
                        </div>

                        {/* Modal Content */}
                        <div className="px-6 py-5 space-y-6">
                            
                            {/* Auto Print Toggle */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-gray-205">
                                        Impression Automatique
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                                        Imprimer le ticket automatiquement après validation du paiement.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAutoPrint(!autoPrint)}
                                    className={`w-12 h-6 rounded-full transition-all duration-200 relative ${
                                        autoPrint ? 'bg-[#007A53]' : 'bg-slate-250 dark:bg-slate-800'
                                    }`}
                                >
                                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${
                                        autoPrint ? 'translate-x-6' : ''
                                    }`} />
                                </button>
                            </div>

                            {/* Sound Alerts volume selector */}
                            <div>
                                <h4 className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-gray-250 mb-3">
                                    Volume Alertes Cuisine
                                </h4>
                                <div className="grid grid-cols-4 gap-2">
                                    {['Désactivé', 'Faible', 'Moyen', 'Fort'].map((v, i) => (
                                        <button
                                            key={v}
                                            type="button"
                                            className={`px-3 py-2 border rounded-xl text-[10px] font-bold uppercase text-center transition-all ${
                                                i === 2 
                                                    ? 'bg-[#005CA9] text-white border-[#005CA9]' 
                                                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-slate-750 hover:bg-slate-100 dark:hover:bg-slate-750'
                                            }`}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Printer selection */}
                            <div>
                                <h4 className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-gray-250 mb-2">
                                    Imprimante par défaut
                                </h4>
                                <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-gray-205 text-xs font-semibold focus:outline-none">
                                    <option>Imprimante Caisse (Thermique 80mm)</option>
                                    <option>Imprimante Réseau Cuisine</option>
                                    <option>Simulation (Affichage uniquement)</option>
                                </select>
                            </div>

                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-850 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setSettingsOpen(false)}
                                className="px-6 py-2.5 bg-[#005CA9] hover:bg-opacity-95 text-white rounded-full font-black text-xs uppercase tracking-widest transition-all active:scale-95 text-center"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            <ConfirmationModal
                isOpen={showLogoutModal}
                title="Déconnexion"
                message="Voulez-vous vraiment vous déconnecter du système ?"
                onConfirm={() => {
                    setShowLogoutModal(false);
                    logout();
                }}
                onClose={() => setShowLogoutModal(false)}
                confirmText="Se déconnecter"
                cancelText="Annuler"
                isDanger={true}
            />
        </div>
    );
};

export default POS;
