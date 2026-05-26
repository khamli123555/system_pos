import { useState, useEffect } from 'react';
import API, { API_BASE_URL } from '../config/api';
import { Plus, Edit, Trash2, Settings, Users, Package, Grid, AlertCircle, ChefHat, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';


import AdminModal from '../components/AdminModal';

const Dashboard = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('products');
    const [loading, setLoading] = useState(true);

    const getImageUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const [modalOpen, setModalOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState({ title: '', fields: [], onSubmit: () => { } });
    const [initialData, setInitialData] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [catRes, prodRes, orderRes, userRes] = await Promise.all([
                API.get('/api/menu/categories'),
                API.get('/api/menu/products'),
                API.get('/api/orders'),
                API.get('/api/auth/users', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
            ]);
            setCategories(catRes.data);
            setProducts(prodRes.data);
            setOrders(orderRes.data);
            setUsers(userRes.data);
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
                await API.delete(`/api/menu/products/${id}`);
                toast.success("Produit supprimé");
                fetchData();
            } catch (err) {
                toast.error("Erreur lors de la suppression");
            }
        }
    };

    const deleteUser = async (id) => {
        if (confirm('Supprimer cet utilisateur ?')) {
            try {
                await API.delete(`/api/auth/users/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
                toast.success("Utilisateur supprimé");
                fetchData();
            } catch (err) {
                toast.error("Erreur lors de la suppression");
            }
        }
    };

    const handleSave = async (url, method, data) => {
        try {
            const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };

            let payload = data;
            // Check if there's a file object in the data
            const hasFile = Object.values(data).some(val => val instanceof File);

            if (hasFile) {
                payload = new FormData();
                Object.entries(data).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        payload.append(key, value);
                    }
                });
                headers['Content-Type'] = 'multipart/form-data';
            }

            if (method === 'post') await API.post(url, payload, { headers });
            else await API.put(url, payload, { headers });

            toast.success("Enregistré avec succès !");
            setModalOpen(false);
            fetchData();
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de l'enregistrement");
        }
    };

    const openProductModal = (product = null) => {
        const data = product ? { ...product } : {};
        setInitialData(data);
        setModalConfig({
            title: product ? 'Modifier Produit' : 'Nouveau Produit',
            fields: [
                { name: 'name', label: 'Nom du Produit', required: true },
                { name: 'price', label: 'Prix', type: 'number', required: true },
                { name: 'category_id', label: 'Catégorie', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })), required: true },
                { name: 'image_url', label: 'Image URL (Lien)', placeholder: 'https://exemple.com/image.jpg' },
                { name: 'image', label: 'OU Upload Image (Fichier Local)', type: 'file' }
            ],
            onSubmit: (data) => handleSave(`/api/menu/products${product ? `/${product.id}` : ''}`, product ? 'put' : 'post', data)
        });
        setModalOpen(true);
    };

    const openCategoryModal = (category = null) => {
        setInitialData(category || {});
        setModalConfig({
            title: category ? 'Modifier Catégorie' : 'Nouvelle Catégorie',
            fields: [
                { name: 'name', label: 'Nom', required: true },
                { name: 'icon', label: 'Icône (Lucide Name)' },
                { name: 'printer_location', label: 'Imprimante', type: 'select', options: [{ value: 'Kitchen', label: 'Cuisine (Standard)' }, { value: 'Grill', label: 'Grill' }] }
            ],
            onSubmit: (data) => handleSave(`/api/menu/categories${category ? `/${category.id}` : ''}`, category ? 'put' : 'post', data)
        });
        setModalOpen(true);
    };

    const openUserModal = (user = null) => {
        setInitialData(user || {});
        setModalConfig({
            title: user ? 'Modifier Utilisateur' : 'Nouvel Utilisateur',
            fields: [
                { name: 'username', label: 'Nom d\'utilisateur', required: true },
                { name: 'password', label: 'Mot de passe', type: 'password', required: !user },
                { name: 'role', label: 'Rôle', type: 'select', options: [{ value: 'admin', label: 'Administrateur' }, { value: 'waiter', label: 'Serveur' }, { value: 'kitchen', label: 'Cuisine' }, { value: 'cashier', label: 'Caissier' }], required: true }
            ],
            onSubmit: (data) => {
                const url = user ? `/api/auth/users/${user.id}` : `/api/auth/register`;
                handleSave(url, user ? 'put' : 'post', data);
            }
        });
        setModalOpen(true);
    };

    // KPI Calculations
    const totalRevenue = orders
        .filter(o => o.status === 'PAID' || o.status === 'paid' || o.status === 'completed')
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

    // Generate dynamic chart data based on last 7 days of real orders
    const getWeeklyData = () => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const dayName = days[d.getDay()];

            const dailyRevenue = orders
                .filter(o => {
                    if (o.status !== 'PAID' && o.status !== 'paid' && o.status !== 'completed') return false;
                    const orderDate = new Date(o.createdAt).toISOString().split('T')[0];
                    return orderDate === dateStr;
                })
                .reduce((sum, order) => {
                    const orderTotal = order.OrderItems?.reduce((acc, item) => acc + (parseFloat(item.price_at_time) * item.quantity), 0) || 0;
                    return sum + orderTotal;
                }, 0);

            data.push({ name: dayName, revenue: dailyRevenue });
        }
        return data;
    };

    const chartData = getWeeklyData();

    if (loading) {
        return (
            <div className="min-h-screen bg-clair-cream dark:bg-dark-950 flex items-center justify-center text-emerald-600 dark:text-emerald-500 transition-colors duration-300">
                Chargement...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-clair-cream dark:bg-dark-950 text-clair-dark dark:text-gray-100 p-8 font-sans overflow-x-hidden transition-colors duration-300">
            {/* Header */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div className="mb-4 lg:mb-0">
                    <h1 className="text-3xl font-black uppercase tracking-tight text-clair-dark dark:text-white mb-1">Dashboard</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Bon retour, Admin 👋</p>
                </div>

                <div className="flex bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 p-1 rounded-xl shadow-sm dark:shadow-none transition-colors w-full lg:w-auto overflow-x-auto no-scrollbar">
                    {['products', 'categories', 'users'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 min-w-max px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === tab
                                ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-md dark:shadow-lg'
                                : 'text-gray-500 dark:text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/50 dark:to-emerald-950 border border-emerald-200 dark:border-emerald-800/30 p-6 rounded-3xl shadow-md dark:shadow-xl relative overflow-hidden group transition-colors">
                    <div className="absolute right-0 top-0 p-6 opacity-20 dark:opacity-10 group-hover:scale-110 transition-transform text-emerald-600 dark:text-emerald-500">
                        <DollarSign size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-widest text-xs mb-2">Revenu Total</p>
                        <h3 className="text-3xl font-black text-clair-dark dark:text-white">{totalRevenue.toFixed(0)} <span className="text-sm text-emerald-600 dark:text-emerald-500 border-none bg-transparent">MAD</span></h3>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/50 dark:to-orange-950 border border-orange-200 dark:border-orange-800/30 p-6 rounded-3xl shadow-md dark:shadow-xl relative overflow-hidden group transition-colors">
                    <div className="absolute right-0 top-0 p-6 opacity-20 dark:opacity-10 group-hover:scale-110 transition-transform text-orange-500 dark:text-orange-500">
                        <ShoppingBag size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-orange-700 dark:text-orange-400 font-bold uppercase tracking-widest text-xs mb-2">Commandes (Auj.)</p>
                        <h3 className="text-3xl font-black text-clair-dark dark:text-white">{todayOrders}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 p-6 rounded-3xl shadow-md dark:shadow-xl flex flex-col justify-center transition-colors">
                    <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">Revenu Hebdomadaire</p>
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
                        <h2 className="text-xl font-bold text-clair-dark dark:text-white">Produits ({products.length})</h2>
                        <button onClick={() => openProductModal()} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md dark:shadow-lg shadow-emerald-500/20 dark:shadow-emerald-900/20 active:scale-95">
                            <Plus size={18} /> Ajouter
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                        {products.map(product => (
                            <div key={product.id} className="bg-white dark:bg-dark-900/50 border border-clair-border dark:border-dark-800 rounded-2xl p-4 flex gap-4 hover:border-emerald-500/50 dark:hover:border-emerald-500/30 transition-all group shadow-sm dark:shadow-none">
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-clair-cream dark:bg-dark-950 flex-shrink-0 border border-clair-border dark:border-dark-800 transition-colors">
                                    {product.image_url ? (
                                        <img src={getImageUrl(product.image_url)} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-700">
                                            <Package size={24} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    <h4 className="font-bold text-clair-dark dark:text-gray-200 line-clamp-1">{product.name}</h4>
                                    <p className="text-emerald-600 dark:text-emerald-500 font-black">{parseFloat(product.price).toFixed(0)} MAD</p>
                                </div>
                                <div className="flex flex-col gap-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => openProductModal(product)} className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-gray-500 dark:text-gray-400 hover:text-clair-dark dark:hover:text-white transition-colors"><Edit size={14} /></button>
                                    <button onClick={() => deleteProduct(product.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'categories' && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-clair-dark dark:text-white">Catégories</h2>
                        <button onClick={() => openCategoryModal()} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md dark:shadow-lg shadow-emerald-500/20 dark:shadow-emerald-900/20 active:scale-95">
                            <Plus size={18} /> Ajouter
                        </button>
                    </div>

                    <div className="bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-none transition-colors">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[500px]">
                                <thead>
                                    <tr className="bg-clair-card dark:bg-white/5 text-gray-600 dark:text-gray-400 text-xs font-bold uppercase tracking-wider transition-colors">
                                        <th className="px-6 py-4">Nom</th>
                                        <th className="px-6 py-4">Printer</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-clair-border dark:divide-white/5 transition-colors">
                                    {categories.map(cat => (
                                        <tr key={cat.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-bold text-clair-dark dark:text-gray-200">{cat.name}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center gap-1.5 ${cat.printer_location === 'Grill' ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400' : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'}`}>
                                                    <ChefHat size={12} /> {cat.printer_location || 'Standard'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 text-gray-500 dark:text-gray-400">
                                                    <button onClick={() => openCategoryModal(cat)} className="hover:text-clair-dark dark:hover:text-white transition-colors"><Edit size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="space-y-6 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-clair-dark dark:text-white">Utilisateurs</h2>
                        <button onClick={() => openUserModal()} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md dark:shadow-lg shadow-emerald-500/20 dark:shadow-emerald-900/20 active:scale-95">
                            <Plus size={18} /> Ajouter
                        </button>
                    </div>

                    <div className="bg-white dark:bg-dark-900 border border-clair-border dark:border-dark-800 rounded-3xl overflow-hidden shadow-sm dark:shadow-none transition-colors">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[600px]">
                                <thead>
                                    <tr className="bg-clair-card dark:bg-white/5 text-gray-600 dark:text-gray-400 text-xs font-bold uppercase tracking-wider transition-colors">
                                        <th className="px-6 py-4">Nom d'utilisateur</th>
                                        <th className="px-6 py-4">Rôle</th>
                                        <th className="px-6 py-4">Date de Création</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-clair-border dark:divide-white/5 transition-colors">
                                    {users.map(user => (
                                        <tr key={user.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-bold text-clair-dark dark:text-gray-200">{user.username}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center gap-1.5 ${user.role === 'admin' ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400' : 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400'}`}>
                                                    <Users size={12} /> {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                                                {new Date(user.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 text-gray-500 dark:text-gray-400">
                                                    <button onClick={() => openUserModal(user)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg hover:text-clair-dark dark:hover:text-white transition-colors"><Edit size={16} /></button>
                                                    <button onClick={() => deleteUser(user.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg hover:text-red-600 dark:hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            <AdminModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={modalConfig.title}
                fields={modalConfig.fields}
                initialData={initialData}
                onSubmit={modalConfig.onSubmit}
            />
        </div>
    );
};

export default Dashboard;
