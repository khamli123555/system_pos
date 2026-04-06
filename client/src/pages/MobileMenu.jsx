import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API, { API_BASE_URL } from '../config/api';
import toast from 'react-hot-toast';
import { ShoppingCart, Plus, Minus, Send, Utensils, Search, CheckCircle, Bell, Filter, Leaf, Flame, WheatOff } from 'lucide-react';
import socket from '../config/socket';

const MobileMenu = () => {
    const { tableNumber } = useParams();
    const navigate = useNavigate();
    
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [customerName, setCustomerName] = useState('');
    const [orderSent, setOrderSent] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [waiterCalled, setWaiterCalled] = useState(false);
    
    // Filters logic
    const [selectedFlags, setSelectedFlags] = useState([]);
    const ALL_FLAGS = [
        { id: 'Vegetarian', label: 'Végétarien', icon: <Leaf size={14} /> },
        { id: 'Spicy', label: 'Épicé', icon: <Flame size={14} /> },
        { id: 'Gluten-Free', label: 'Sans Gluten', icon: <WheatOff size={14} /> }
    ];

    const getImageUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const catRes = await API.get('/api/menu/categories');
                const prodRes = await API.get('/api/menu/products');
                setCategories(catRes.data);
                
                // Demo: Add mock tags if missing from backend
                const prods = prodRes.data.map(p => {
                    const name = p.name.toLowerCase();
                    const tags = [];
                    if (name.includes('salade') || name.includes('vege') || name.includes('vert')) tags.push('Vegetarian');
                    if (name.includes('epicé') || name.includes('spicy') || name.includes('hot')) tags.push('Spicy');
                    if (name.includes('sans gluten') || name.includes('gf')) tags.push('Gluten-Free');
                    return { ...p, tags };
                });
                setProducts(prods);
            } catch(e) {
                toast.error("Erreur chargement du menu");
            }
        };
        fetchMenu();
    }, []);

    const addToCart = (product) => {
        const existing = cart.find(item => item.product_id === product.id);
        if (existing) {
            setCart(cart.map(item => item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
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

    const updateQuantity = (productId, delta) => {
        setCart(cart.map(item => {
            if (item.product_id === productId) {
                const newQty = item.quantity + delta;
                if (newQty <= 0) return null;
                return { ...item, quantity: newQty };
            }
            return item;
        }).filter(Boolean));
    };

    const sendOrder = async () => {
        if (cart.length === 0) return;
        if (!customerName.trim()) return toast.error("Veuillez entrer votre prénom pour la commande.");
        
        try {
            await API.post('/api/orders/public', {
                items: cart,
                customer_name: customerName,
                table_number: tableNumber,
                order_type: 'dine-in',
                status: 'SENT_TO_KITCHEN'
            });
            setOrderSent(true);
            setCart([]);
            toast.success("Commande envoyée en cuisine !");
        } catch (err) {
            toast.error("Erreur lors de l'envoi");
        }
    };

    const callWaiter = () => {
        if (waiterCalled) return;
        setWaiterCalled(true);
        toast.success("Le serveur a été appelé.", { icon: '🛎️' });
        socket.emit('call_waiter', { tableNumber });
        setTimeout(() => setWaiterCalled(false), 60000); // Reset after 1 minute
    };

    const toggleFlag = (flagId) => {
        setSelectedFlags(prev => prev.includes(flagId) ? prev.filter(f => f !== flagId) : [...prev, flagId]);
    };

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        const productTags = p.tags || [];
        const matchesFlags = selectedFlags.length === 0 || selectedFlags.every(flag => productTags.includes(flag));
        return matchesCategory && matchesSearch && matchesFlags;
    });

    if (orderSent) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white text-center font-sans">
                <div className="bg-white/10 backdrop-blur-3xl border border-white/20 p-10 rounded-3xl shadow-2xl flex flex-col items-center gap-6 max-w-sm w-full">
                    <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-400">
                        <CheckCircle size={48} className="text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-emerald-300 to-emerald-500 text-transparent bg-clip-text">Commande Reçue</h2>
                        <p className="text-slate-300 mt-2 text-sm">Merci {customerName} !<br/>Notre cuisine prépare vos plats.</p>
                    </div>
                    <button onClick={() => setOrderSent(false)} className="w-full mt-4 bg-emerald-500 text-slate-950 font-bold py-4 rounded-xl active:scale-95 transition-transform hover:bg-emerald-400">Nouvelle Commande</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#07090E] text-white font-sans overflow-hidden pb-40">
            {/* Call Waiter FAB */}
            <button 
                onClick={callWaiter}
                className={`fixed top-6 right-6 z-50 p-4 rounded-full shadow-[0_0_20px_rgba(233,69,96,0.5)] transition-all ${waiterCalled ? 'bg-gray-600 cursor-not-allowed scale-95' : 'bg-brand hover:brightness-110 active:scale-95 animate-bounce'}`}
            >
                <Bell size={24} className={waiterCalled ? "text-gray-300" : "text-white"} />
            </button>

            {/* Header */}
            <div className="h-[25vh] w-full bg-gradient-to-br from-indigo-900/40 via-[#07090E] to-emerald-900/30 relative">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
                <div className="absolute bottom-6 left-6 right-20 z-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-md">Menu</h1>
                        <p className="text-emerald-400 font-bold tracking-widest text-sm uppercase mt-1">Table {tableNumber}</p>
                    </div>
                </div>
            </div>

            <div className="px-5 mt-6">
                <div className="relative mb-4">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input 
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium text-sm"
                        placeholder="Chercher un plat..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Filters - Flags */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 pb-2">
                    <div className="flex items-center gap-2 px-3 text-gray-400"><Filter size={14} /></div>
                    {ALL_FLAGS.map(flag => {
                        const isSelected = selectedFlags.includes(flag.id);
                        return (
                            <button 
                                key={flag.id} 
                                onClick={() => toggleFlag(flag.id)}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${isSelected ? 'bg-emerald-500 text-white border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'}`}
                            >
                                {flag.icon} {flag.label}
                            </button>
                        );
                    })}
                </div>

                {/* Categories - Horizontal Scroll */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                    <button onClick={() => setSelectedCategory(null)} className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${!selectedCategory ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-white/5 text-gray-300 border-white/10'}`}>
                        Tout
                    </button>
                    {categories.map(c => (
                        <button key={c.id} onClick={() => setSelectedCategory(c.id)} className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${selectedCategory === c.id ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-white/5 text-gray-300 border-white/10'}`}>
                            {c.name}
                        </button>
                    ))}
                </div>

                {/* Products Grid */}
                {filteredProducts.length === 0 ? (
                     <div className="text-center py-20 text-gray-500">Aucun produit trouvé.</div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 mt-8">
                        {filteredProducts.map(p => {
                            const inCart = cart.find(i => i.product_id === p.id);
                            return (
                                <div key={p.id} className="bg-white/[0.03] border border-white/10 rounded-3xl p-3 flex flex-col relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-3 z-10 font-black text-white text-sm bg-black/50 backdrop-blur-md rounded-bl-xl">{parseFloat(p.price).toFixed(0)} MAD</div>
                                    
                                    {p.tags && p.tags.length > 0 && (
                                        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
                                            {p.tags.includes('Vegetarian') && <div className="bg-emerald-500 text-white p-1 rounded-md"><Leaf size={12}/></div>}
                                            {p.tags.includes('Spicy') && <div className="bg-orange-500 text-white p-1 rounded-md"><Flame size={12}/></div>}
                                            {p.tags.includes('Gluten-Free') && <div className="bg-yellow-500 text-white p-1 rounded-md"><WheatOff size={12}/></div>}
                                        </div>
                                    )}

                                    <div className="aspect-square w-full rounded-2xl overflow-hidden bg-white/5 mb-3">
                                        {p.image_url ? (
                                            <img src={getImageUrl(p.image_url)} alt={p.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-white/20"><Utensils size={32} /></div>
                                        )}
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <h3 className="text-sm font-bold text-gray-200 line-clamp-2 leading-tight uppercase tracking-tight">{p.name}</h3>
                                        
                                        {inCart ? (
                                            <div className="flex items-center justify-between w-full mt-3 bg-white/10 rounded-xl p-1 border border-white/10">
                                                <button onClick={() => updateQuantity(p.id, -1)} className="p-2 text-white"><Minus size={14}/></button>
                                                <span className="font-bold text-sm">{inCart.quantity}</span>
                                                <button onClick={() => updateQuantity(p.id, 1)} className="p-2 text-white"><Plus size={14}/></button>
                                            </div>
                                        ) : (
                                            <button onClick={() => addToCart(p)} className="w-full mt-3 bg-white/10 hover:bg-white/20 text-white font-bold py-2 rounded-xl text-xs active:scale-95 transition-all flex justify-center items-center gap-2 border border-white/10">
                                                <Plus size={14}/> Ajouter
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Bottom Floating Bar */}
            <div className={`fixed bottom-0 left-0 right-0 p-5 z-50 transition-transform duration-500 ease-in-out ${cart.length > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
                <div className="bg-[#0f172a]/90 backdrop-blur-xl border border-white/20 rounded-3xl p-5 shadow-2xl flex flex-col gap-4">
                    <input 
                        type="text" 
                        placeholder="Votre Prénom..." 
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-400 placeholder:text-gray-400"
                    />
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total</p>
                            <p className="text-2xl font-black text-white">{total.toFixed(0)} <span className="text-sm text-gray-500 font-bold">MAD</span></p>
                        </div>
                        <button onClick={sendOrder} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-[0_5px_20px_rgba(99,102,241,0.4)] flex items-center gap-2 active:scale-95 transition-transform hover:brightness-110">
                            Commander <Send size={16}/>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MobileMenu;
