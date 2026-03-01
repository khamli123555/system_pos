import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../config/api';
import { Store, ArrowRight, Activity } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import toast from 'react-hot-toast';

const RestaurantSelection = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const res = await API.get('/api/restaurants');
                setRestaurants(res.data);
            } catch (error) {
                console.error('Failed to fetch restaurants:', error);
                toast.error('Erreur de chargement des restaurants');
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurants();
    }, []);

    const handleSelect = (id) => {
        navigate(`/restaurant/${id}/login`);
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-clair-cream dark:bg-dark-950 px-4 py-12 relative overflow-hidden transition-colors duration-300">
            {/* Theme Toggle in top right */}
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Background Blob Effects */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-400/20 dark:bg-emerald-600/20 rounded-full blur-[100px] animate-blob"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-orange-400/20 dark:bg-orange-600/20 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>

            <div className="w-full max-w-4xl space-y-8 relative z-10 transition-all">
                {/* Header */}
                <div className="flex flex-col items-center mb-12">
                    <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 shadow-xl shadow-emerald-900/20 mb-6">
                        <Store className="h-14 w-14 text-white" />
                    </div>
                    <h2 className="text-center text-4xl md:text-5xl font-black text-clair-dark dark:text-white uppercase tracking-tight">Sélectionnez Votre Restaurant</h2>
                    <p className="mt-4 text-center text-lg text-gray-500 dark:text-gray-400 font-medium max-w-lg">Veuillez choisir l'établissement pour lequel vous souhaitez vous connecter.</p>
                </div>

                {/* Restaurant List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full flex justify-center py-12">
                            <Activity className="animate-spin text-emerald-500" size={48} />
                        </div>
                    ) : restaurants.length === 0 ? (
                        <div className="col-span-full text-center text-gray-500 py-12 bg-white dark:bg-dark-900 rounded-3xl border border-dashed border-gray-300 dark:border-dark-700">
                            Aucun restaurant trouvé. Veuillez contacter l'administrateur.
                        </div>
                    ) : (
                        restaurants.map((restaurant) => (
                            <div
                                key={restaurant.id}
                                onClick={() => handleSelect(restaurant.id)}
                                className="group cursor-pointer bg-white/70 dark:bg-dark-900/70 backdrop-blur-md rounded-3xl p-8 border border-clair-border dark:border-dark-800 shadow-lg hover:shadow-2xl hover:border-emerald-400 dark:hover:border-emerald-500 transition-all duration-300 transform hover:-translate-y-2 flex flex-col justify-between min-h-[220px]"
                            >
                                <div>
                                    <div className="bg-emerald-100 dark:bg-emerald-900/50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                        <Store className="text-emerald-600 dark:text-emerald-400" size={32} />
                                    </div>
                                    <h3 className="text-2xl font-black text-clair-dark dark:text-white uppercase tracking-tight">{restaurant.name}</h3>
                                </div>
                                <div className="mt-6 flex items-center justify-between text-emerald-600 dark:text-emerald-500 font-bold uppercase text-sm tracking-widest group-hover:text-orange-500 transition-colors">
                                    <span>Se Connecter</span>
                                    <ArrowRight className="transform translate-x-0 group-hover:translate-x-2 transition-transform" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Footer / Copyright */}
            <div className="absolute bottom-6 text-center w-full text-gray-600 text-xs font-medium uppercase tracking-widest opacity-50">
                &copy; 2026 POS System v2.0
            </div>
        </div>
    );
};

export default RestaurantSelection;
