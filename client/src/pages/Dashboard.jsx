import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Settings, Users, Package, Grid, AlertCircle, ChefHat, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('products');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [catRes, prodRes, orderRes] = await Promise.all([
                axios.get('http://localhost:5000/api/menu/categories'),
                axios.get('http://localhost:5000/api/menu/products'),
                axios.get('http://localhost:5000/api/orders')
            ]);
            setCategories(catRes.data);
            setProducts(prodRes.data);
            setOrders(orderRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            toast.error("Erreur de chargement des données");
            setLoading(false);
        }
    };

    const deleteProduct = async (id) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            try {
                await axios.delete(`http://localhost:5000/api/menu/products/${id}`);
                toast.success("Produit supprimé");
                fetchData();
            } catch (err) {
                toast.error("Erreur lors de la suppression");
            }
        }
    };

    // KPI Calculations
    const totalRevenue = orders
        .filter(o => o.status === 'paid')
        .reduce((sum, order) => {
            // Calculate order total from items if not stored directly
            const orderTotal = order.OrderItems.reduce((acc, item) => acc + (parseFloat(item.price_at_time) * item.quantity), 0);
            return sum + orderTotal;
        }, 0);

    const todayOrders = orders.filter(o => {
        const today = new Date().toISOString().split('T')[0];
        const orderDate = new Date(o.createdAt).toISOString().split('T')[0];
        return today === orderDate;
    }).length;

    // Mock Data for Chart (since we might not have enough history)
    const chartData = [
        { name: 'Mon', revenue: 4000 },
        { name: 'Tue', revenue: 3000 },
        { name: 'Wed', revenue: 2000 },
        { name: 'Thu', revenue: 2780 },
        { name: 'Fri', revenue: 1890 },
        { name: 'Sat', revenue: 2390 },
        { name: 'Sun', revenue: 3490 },
    ];

    if (loading) return <div className="min-h-screen bg-dark-950 flex items-center justify-center text-emerald-500">Chargement...</div>;

    return (
        <div className="min-h-screen bg-dark-950 text-gray-100 p-8 font-sans overflow-x-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black uppercase tracking-tight text-white mb-1">Dashboard</h1>
                    <p className="text-sm text-gray-400 font-medium">Bon retour, Admin 👋</p>
                </div>

                <div className="flex bg-dark-900 rings-1 ring-white/10 p-1 rounded-xl">
                    {['products', 'categories', 'users'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === tab
                                ? 'bg-emerald-600 text-white shadow-lg'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-emerald-900/50 to-emerald-950 border border-emerald-800/30 p-6 rounded-3xl shadow-xl relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                        <DollarSign size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-emerald-400 font-bold uppercase tracking-widest text-xs mb-2">Revenu Total</p>
                        <h3 className="text-3xl font-black text-white">{totalRevenue.toFixed(0)} <span className="text-sm text-emerald-500">MAD</span></h3>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-orange-900/50 to-orange-950 border border-orange-800/30 p-6 rounded-3xl shadow-xl relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                        <ShoppingBag size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-orange-400 font-bold uppercase tracking-widest text-xs mb-2">Commandes (Auj.)</p>
                        <h3 className="text-3xl font-black text-white">{todayOrders}</h3>
                    </div>
                </div>

                <div className="bg-dark-900 border border-white/5 p-6 rounded-3xl shadow-xl flex flex-col justify-center">
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">Revenu Hebdomadaire</p>
                    <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {activeTab === 'products' && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">Produits ({products.length})</h2>
                        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-emerald-900/20 active:scale-95">
                            <Plus size={18} /> Ajouter
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                        {products.map(product => (
                            <div key={product.id} className="bg-dark-900/50 border border-white/5 rounded-2xl p-4 flex gap-4 hover:border-emerald-500/30 transition-all group">
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-dark-950 flex-shrink-0 border border-white/5">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-700">
                                            <Package size={24} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    <h4 className="font-bold text-gray-200 line-clamp-1">{product.name}</h4>
                                    <p className="text-emerald-500 font-black">{parseFloat(product.price).toFixed(0)} MAD</p>
                                </div>
                                <div className="flex flex-col gap-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"><Edit size={14} /></button>
                                    <button onClick={() => deleteProduct(product.id)} className="p-1.5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'categories' && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">Catégories</h2>
                        <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg shadow-emerald-900/20 active:scale-95">
                            <Plus size={18} /> Ajouter
                        </button>
                    </div>

                    <div className="bg-dark-900 border border-white/5 rounded-3xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-wider">
                                    <th className="px-6 py-4">Nom</th>
                                    <th className="px-6 py-4">Printer</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {categories.map(cat => (
                                    <tr key={cat.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-200">{cat.name}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center gap-1.5 ${cat.printer_location === 'Grill' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                                <ChefHat size={12} /> {cat.printer_location || 'Standard'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2 text-gray-400">
                                                <button className="hover:text-white transition-colors"><Edit size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
                    <div className="p-6 bg-white/5 rounded-full">
                        <Users size={48} className="text-gray-400" />
                    </div>
                    <p className="text-gray-400 font-medium">Gestion des utilisateurs bientôt disponible</p>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
