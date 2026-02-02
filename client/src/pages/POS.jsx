import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, LayoutGrid, CreditCard, LogOut, Utensils, Send, Printer, User, Search, Trash2, Plus, Minus } from 'lucide-react';
import ReceiptModal from '../components/ReceiptModal';

const POS = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [tableNumber, setTableNumber] = useState('');
    const [showReceipt, setShowReceipt] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [autoPrint, setAutoPrint] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [lastOrder, setLastOrder] = useState(null);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const catRes = await axios.get('http://localhost:5000/api/menu/categories');
                setCategories(catRes.data);
                const prodRes = await axios.get('http://localhost:5000/api/menu/products');
                setProducts(prodRes.data);

                // Handle loading an order for edit
                const params = new URLSearchParams(window.location.search);
                const editId = params.get('edit');
                if (editId) {
                    const orderRes = await axios.get(`http://localhost:5000/api/orders/${editId}`);
                    const orderData = orderRes.data;
                    setTableNumber(orderData.table_number.toString());
                    setCart(orderData.OrderItems.map(item => ({
                        product_id: item.product_id,
                        name: item.Product?.name,
                        price: parseFloat(item.price_at_time),
                        quantity: item.quantity,
                        notes: item.notes || ''
                    })));
                }
            } catch (err) {
                console.error("Failed to fetch menu/order", err);
            }
        };
        fetchMenu();
    }, []);

    const addToCart = (product) => {
        const existing = cart.find(item => item.product_id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            ));
        } else {
            setCart([...cart, {
                product_id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                quantity: 1,
                notes: ''
            }]);
        }
    };

    const updateItemNote = (productId, note) => {
        setCart(cart.map(item =>
            item.product_id === productId ? { ...item, notes: note } : item
        ));
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.product_id !== productId));
    };

    const updateQuantity = (productId, delta) => {
        setCart(cart.map(item => {
            if (item.product_id === productId) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const total = subtotal; // For now. Modal will add tax.

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const handleCheckout = async () => {
        if (cart.length === 0) return alert('Votre panier est vide');
        if (!tableNumber) return alert('Veuillez sélectionner une table');

        try {
            const res = await axios.post('http://localhost:5000/api/orders', {
                items: cart,
                table_number: tableNumber,
                order_type: tableNumber === 'Emporter' ? 'takeaway' : 'dine-in',
                status: 'paid', // Direct checkout
                payment_method: 'cash'
            });
            console.log('Order Paid:', res.data);
            setLastOrder({ cart: [...cart], tableNumber }); // Save data for receipt before clearing
            setPaymentMethod('cash');
            setAutoPrint(true);
            setShowReceipt(true);
            setCart([]);
            setTableNumber('');
        } catch (err) {
            console.error(err);
            alert('Erreur lors de la validation');
        }
    };

    const handleSendToKitchen = async () => {
        if (cart.length === 0) return alert('Panier vide');
        if (!tableNumber) return alert('Veuillez sélectionner une table');

        try {
            const res = await axios.post('http://localhost:5000/api/orders', {
                items: cart,
                table_number: tableNumber,
                order_type: tableNumber === 'Emporter' ? 'takeaway' : 'dine-in',
                status: 'pending' // Sent to kitchen
            });
            console.log('Sent to Kitchen:', res.data);
            alert('Commande envoyée en cuisine !');
            setCart([]);
            setTableNumber('');
        } catch (err) {
            console.error(err);
            alert('Erreur lors de l’envoi');
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-emerald-950 font-sans text-gray-100">
            {/* Left Sidebar: Categories & Products */}
            <div className="flex w-3/4 flex-col border-r border-emerald-900/50">
                {/* Header Section */}
                <div className="flex h-20 items-center justify-between bg-emerald-900/40 backdrop-blur-md px-8 shadow-lg border-b border-emerald-800/30">
                    <div className="flex items-center gap-3">
                        <div className="bg-orange-500 p-2 rounded-lg shadow-inner">
                            <Utensils className="text-white" size={24} />
                        </div>
                        <h1 className="text-xl font-black uppercase tracking-widest text-orange-400">Restro POS</h1>
                    </div>

                    <div className="flex flex-1 max-w-md mx-8">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" size={18} />
                            <input
                                type="text"
                                placeholder="Rechercher un plat..."
                                className="w-full bg-emerald-900/50 border border-emerald-700/50 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 placeholder:text-emerald-600 transition-all font-medium"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-emerald-900/60 px-4 py-2 rounded-xl border border-emerald-700/30">
                            <span className="text-xs font-bold text-emerald-400 uppercase">Table:</span>
                            <select
                                value={tableNumber}
                                onChange={(e) => setTableNumber(e.target.value)}
                                className="bg-transparent text-sm font-bold text-orange-400 focus:outline-none border-none cursor-pointer"
                            >
                                <option value="" className="text-gray-900 font-sans">Sélectionner</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                    <option key={n} value={n} className="text-gray-900 font-sans">Table {n}</option>
                                ))}
                                <option value="Emporter" className="text-gray-900 font-sans">Emporter</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Categories Bar */}
                <div className="flex min-h-[70px] items-center space-x-3 bg-emerald-900/20 px-8 py-3 overflow-x-auto no-scrollbar">
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={`flex whitespace-nowrap items-center space-x-2 rounded-xl px-5 py-2.5 font-bold transition-all transform active:scale-95 ${!selectedCategory ? 'bg-orange-500 text-white shadow-lg' : 'bg-emerald-800/40 text-emerald-300 hover:bg-emerald-800/60'}`}
                    >
                        <LayoutGrid size={18} />
                        <span className="text-sm">Tous les Menu</span>
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex whitespace-nowrap items-center space-x-2 rounded-xl px-5 py-2.5 font-bold transition-all transform active:scale-95 ${selectedCategory === cat.id ? 'bg-orange-500 text-white shadow-lg' : 'bg-emerald-800/40 text-emerald-300 hover:bg-emerald-800/60'}`}
                        >
                            <span className="text-sm uppercase">{cat.name}</span>
                        </button>
                    ))}
                </div>

                {/* Product Grid */}
                <div className="flex-1 overflow-y-auto p-8 no-scrollbar scroll-smooth">
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                        {filteredProducts.map(product => (
                            <div
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="group relative cursor-pointer overflow-hidden rounded-2xl bg-emerald-900/30 border border-emerald-800/40 p-3 transition-all hover:bg-emerald-900/50 hover:border-orange-500/30 active:scale-95 shadow-xl"
                            >
                                <div className="aspect-square w-full mb-3 overflow-hidden rounded-xl bg-emerald-950">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="h-full w-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Utensils className="text-emerald-800" size={40} />
                                        </div>
                                    )}
                                </div>
                                <div className="px-1">
                                    <h3 className="text-sm font-bold text-gray-200 line-clamp-1 mb-1 group-hover:text-white uppercase tracking-tight">{product.name}</h3>
                                    <div className="flex items-center justify-between">
                                        <p className="text-lg font-black text-orange-500">{parseFloat(product.price).toFixed(0)} <span className="text-[10px] text-orange-400 font-bold ml-0.5">MAD</span></p>
                                        <div className="bg-orange-500/10 p-1.5 rounded-lg text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                            <Plus size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Sidebar: Panier (Cart) */}
            <div className="flex w-1/4 flex-col bg-emerald-950 border-emerald-900 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.5)]">
                <div className="flex h-20 items-center justify-between border-b border-emerald-900/50 px-6 bg-emerald-900/10">
                    <h2 className="flex items-center text-xl font-black text-gray-200 uppercase tracking-widest">
                        <ShoppingCart className="mr-3 text-orange-500" /> Panier
                    </h2>
                    {cart.length > 0 && (
                        <button onClick={() => setCart([])} className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors uppercase">Vider</button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-emerald-800 space-y-4">
                            <div className="p-8 rounded-full bg-emerald-900/10 border-2 border-emerald-900/20 animate-pulse">
                                <ShoppingCart size={64} className="opacity-40" />
                            </div>
                            <p className="font-bold text-sm uppercase tracking-tighter opacity-60">Votre panier est vide</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {cart.map((item, index) => (
                                <div key={index} className="flex flex-col gap-2 rounded-2xl bg-emerald-900/20 border border-emerald-800/30 p-4 transition-all hover:bg-emerald-900/30">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h4 className="font-bold text-sm text-gray-200 uppercase tracking-tighter line-clamp-2">{item.name}</h4>
                                            <input
                                                type="text"
                                                placeholder="Note (ex: Sans oignon)"
                                                className="mt-1 w-full bg-transparent text-[10px] text-emerald-500 italic focus:outline-none border-b border-emerald-900/50"
                                                value={item.notes}
                                                onChange={(e) => updateItemNote(item.product_id, e.target.value)}
                                            />
                                        </div>
                                        <button onClick={() => removeFromCart(item.product_id)} className="ml-3 text-red-900 hover:text-red-400 transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center gap-3 bg-emerald-950/50 rounded-lg p-1 border border-emerald-800/20">
                                            <button
                                                onClick={() => updateQuantity(item.product_id, -1)}
                                                className="p-1 text-emerald-400 hover:text-orange-500 transition-colors"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span className="text-xs font-black text-orange-400 w-4 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.product_id, 1)}
                                                className="p-1 text-emerald-400 hover:text-orange-500 transition-colors"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                        <div className="font-black text-gray-100 italic">{(item.price * item.quantity).toFixed(0)} <span className="text-[10px] text-gray-500">MAD</span></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="border-t border-emerald-900/50 bg-emerald-900/10 p-6 space-y-4 shadow-[0_-10px_30px_-5px_rgba(0,0,0,0.3)]">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm text-emerald-400 font-bold uppercase tracking-wider">
                            <span>Sous-total</span>
                            <span>{subtotal.toFixed(0)} MAD</span>
                        </div>
                        <div className="flex justify-between text-2xl font-black text-white italic border-t border-emerald-800/30 pt-4">
                            <span className="text-orange-500 uppercase not-italic tracking-tighter">Total</span>
                            <span>{total.toFixed(0)} <span className="text-sm">MAD</span></span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={handleSendToKitchen}
                            disabled={cart.length === 0}
                            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all ${cart.length === 0 ? 'bg-emerald-900/40 text-emerald-800 cursor-not-allowed' : 'bg-emerald-800 text-emerald-200 hover:bg-emerald-700 active:scale-95 shadow-lg'}`}
                        >
                            <Send size={16} /> En Cuisine
                        </button>
                        <button
                            onClick={handleCheckout}
                            disabled={cart.length === 0}
                            className={`flex items-center justify-center gap-2 rounded-xl py-4 text-xs font-black uppercase tracking-widest transition-all ${cart.length === 0 ? 'bg-emerald-900/40 text-emerald-800 cursor-not-allowed' : 'bg-orange-600 text-white hover:bg-orange-700 active:scale-95 shadow-[0_0_20px_rgba(234,88,12,0.3)]'}`}
                        >
                            <Printer size={16} /> Facture
                        </button>
                    </div>

                    <button
                        disabled={cart.length === 0}
                        className={`w-full flex items-center justify-center gap-2 rounded-xl py-4 text-sm font-black uppercase tracking-widest transition-all ${cart.length === 0 ? 'bg-emerald-900/40 text-emerald-800 cursor-not-allowed' : 'bg-emerald-100 text-emerald-900 hover:bg-white active:scale-95 shadow-xl'}`}
                    >
                        <CreditCard size={18} /> Paiement
                    </button>
                </div>
            </div>

            {/* Receipt Modal */}
            <ReceiptModal
                isOpen={showReceipt}
                onClose={() => {
                    setShowReceipt(false);
                    setAutoPrint(false);
                    setLastOrder(null);
                }}
                cart={lastOrder ? lastOrder.cart : []}
                tableNumber={lastOrder ? lastOrder.tableNumber : ''}
                autoPrint={autoPrint}
                paymentMethod={paymentMethod === 'cash' ? 'Espèces' : 'Carte'}
            />
        </div>
    );
};

export default POS;
