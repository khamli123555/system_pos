import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Settings, Users, Package, Grid, AlertCircle, ChefHat } from 'lucide-react';

const Dashboard = () => {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [activeTab, setActiveTab] = useState('products'); // 'products', 'categories', 'users'

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const catRes = await axios.get('http://localhost:5000/api/menu/categories');
            setCategories(catRes.data);
            const prodRes = await axios.get('http://localhost:5000/api/menu/products');
            setProducts(prodRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const deleteProduct = async (id) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            try {
                await axios.delete(`http://localhost:5000/api/menu/products/${id}`);
                fetchData();
            } catch (err) {
                console.error(err);
            }
        }
    };

    return (
        <div className="min-h-screen bg-emerald-950 text-gray-100 p-8 font-sans">
            {/* Header */}
            <div className="flex items-center justify-between mb-10 bg-emerald-900/30 p-5 rounded-2xl border border-emerald-800/30 backdrop-blur-md shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-800 p-3 rounded-xl">
                        <Settings className="text-orange-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-widest text-emerald-400">Admin Management</h1>
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-tighter italic">Contrôle Total du Système</p>
                    </div>
                </div>

                <div className="flex bg-emerald-950/50 p-1.5 rounded-xl border border-emerald-800/20 shadow-inner">
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === 'products' ? 'bg-orange-600 text-white shadow-lg' : 'text-emerald-500 hover:bg-emerald-900/30'}`}
                    >
                        <Package size={14} /> Produits
                    </button>
                    <button
                        onClick={() => setActiveTab('categories')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === 'categories' ? 'bg-orange-600 text-white shadow-lg' : 'text-emerald-500 hover:bg-emerald-900/30'}`}
                    >
                        <Grid size={14} /> Catégories
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === 'users' ? 'bg-orange-600 text-white shadow-lg' : 'text-emerald-500 hover:bg-emerald-900/30'}`}
                    >
                        <Users size={14} /> Utilisateurs
                    </button>
                </div>
            </div>

            {activeTab === 'products' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-black uppercase tracking-tighter text-white">Liste des Produits</h2>
                        <button className="flex items-center gap-2 bg-emerald-100 text-emerald-900 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all transform active:scale-95 shadow-xl shadow-white/5">
                            <Plus size={16} /> Ajouter un Produit
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                        {products.map(product => (
                            <div key={product.id} className="bg-emerald-900/20 border border-emerald-800/40 rounded-2xl p-4 flex gap-4 transition-all hover:bg-emerald-900/40 hover:border-orange-500/30 shadow-xl group">
                                <div className="w-20 h-20 rounded-xl overflow-hidden bg-emerald-950 flex-shrink-0">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-emerald-800">
                                            <Package size={32} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-gray-100 uppercase tracking-tight line-clamp-1 group-hover:text-orange-400 transition-colors">{product.name}</h4>
                                    <p className="text-lg font-black text-white italic mt-1">{product.price} <span className="text-[10px] text-emerald-500 uppercase not-italic">MAD</span></p>
                                    <div className="flex gap-4 mt-3">
                                        <button className="text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-white transition-colors flex items-center gap-1">
                                            <Edit size={12} /> Edit
                                        </button>
                                        <button
                                            onClick={() => deleteProduct(product.id)}
                                            className="text-[10px] font-black uppercase tracking-widest text-red-900 hover:text-red-400 transition-colors flex items-center gap-1"
                                        >
                                            <Trash2 size={12} /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'categories' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-black uppercase tracking-tighter text-white">Catégories & Imprimantes</h2>
                        <button className="flex items-center gap-2 bg-emerald-100 text-emerald-900 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all transform active:scale-95 shadow-xl">
                            <Plus size={16} /> Nouvelle Catégorie
                        </button>
                    </div>

                    <div className="bg-emerald-900/20 border border-emerald-800/40 rounded-2xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-emerald-900/40 text-emerald-500 text-[10px] font-black uppercase tracking-widest border-b border-emerald-800/30">
                                    <th className="px-8 py-5">Nom</th>
                                    <th className="px-8 py-5">Destination Impression</th>
                                    <th className="px-8 py-5">Icône</th>
                                    <th className="px-8 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-emerald-800/20">
                                {categories.map(cat => (
                                    <tr key={cat.id} className="hover:bg-emerald-800/10 transition-colors group">
                                        <td className="px-8 py-5 font-bold text-gray-100 uppercase tracking-tight">{cat.name}</td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-2 w-fit ${cat.printer_location === 'Grill' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                                <ChefHat size={12} /> {cat.printer_location || 'Standard'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="bg-emerald-950 p-2 rounded-lg w-fit text-emerald-400 border border-emerald-900 group-hover:border-orange-500/30 transition-colors">
                                                <AlertCircle size={14} />
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2 rounded-lg bg-emerald-800/50 hover:bg-emerald-800 text-emerald-400 transition-all"><Edit size={16} /></button>
                                                <button className="p-2 rounded-lg bg-red-900/20 hover:bg-red-900 text-red-500 transition-all"><Trash2 size={16} /></button>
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
                <div className="flex items-center justify-center h-96 opacity-30 text-emerald-800 font-black uppercase tracking-widest italic">
                    <Users size={48} className="mr-4" />
                    Bientôt Disponible: Gestion des Utilisateurs
                </div>
            )}
        </div>
    );
};

export default Dashboard;
