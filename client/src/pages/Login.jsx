import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Utensils, ShieldCheck, User, ChefHat } from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeToggle } from '../components/ThemeToggle';

const Login = () => {
    const [role, setRole] = useState('waiter'); // 'waiter' | 'admin' | 'kitchen' | 'cashier'
    const [username, setUsername] = useState('waiter1');
    const [password, setPassword] = useState('password123');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    // Auto-fill suggested credentials
    useEffect(() => {
        if (role === 'admin') {
            setUsername('admin');
            setPassword('password123');
        } else if (role === 'kitchen') {
            setUsername('kitchen');
            setPassword('password123');
        } else if (role === 'cashier') {
            setUsername('cashier1');
            setPassword('password123');
        } else {
            setUsername('waiter1');
            setPassword('password123');
        }
    }, [role]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(username, password);
            toast.success(`Bienvenue, ${username} !`);

            // Redirect based on role
            // Note: login function doesn't always return user immediately if context updates async.
            // But we can check username or just let implicit redirect happen if logic exists, 
            // but explicit is better. 
            // Better to rely on the role we just selected if credentials match.

            if (user.role === 'kitchen') {
                navigate('/kitchen');
            } else if (user.role === 'admin') {
                navigate('/dashboard');
            } else if (user.role === 'cashier') {
                navigate('/cashier');
            } else {
                navigate('/pos');
            }
        } catch (err) {
            toast.error('Identifiants incorrects');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-moroccan-watermark dark:bg-dark-950 px-4 py-12 relative overflow-hidden transition-colors duration-300">
            {/* Theme Toggle in top right */}
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-2xl space-y-8 rounded-[2.5rem] bg-white/90 dark:bg-dark-900/90 backdrop-blur-xl border-2 border-clair-border dark:border-slate-800 p-12 shadow-2xl relative z-10 overflow-hidden transition-all">
                {/* Top Zellij Accent Line */}
                <div className="absolute top-0 left-0 right-0 h-3 bg-zellij rounded-t-[2.5rem]"></div>

                {/* Header */}
                <div className="flex flex-col items-center pt-4">
                    <div className="rounded-full bg-primary-50/80 dark:bg-primary-950/40 p-4 border border-clair-border dark:border-slate-800 shadow-sm mb-4">
                        <Utensils className="h-10 w-10 text-primary-500" />
                    </div>
                    <h2 className="text-center text-4xl font-serif font-black text-primary-500 dark:text-white uppercase tracking-widest">Resto Tetouan</h2>
                    <p className="mt-3 text-center text-xs text-slate-600 dark:text-gray-455 font-bold uppercase tracking-widest italic">L'élégance de la cuisine de Tétouan à votre service</p>
                </div>

                {/* Role Selector */}
                <div className="grid grid-cols-4 gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => setRole('waiter')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 ${role === 'waiter'
                            ? 'bg-primary-500 dark:bg-primary-600 border-primary-500 dark:border-primary-500 text-white shadow-xl scale-[1.02]'
                            : 'bg-slate-55 dark:bg-dark-950/50 border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-dark-950 hover:text-primary-500 dark:hover:text-gray-300'
                            }`}
                    >
                        <User size={28} strokeWidth={role === 'waiter' ? 3 : 2} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Serveur</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('kitchen')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 ${role === 'kitchen'
                            ? 'bg-primary-500 dark:bg-primary-600 border-primary-500 dark:border-primary-500 text-white shadow-xl scale-[1.02]'
                            : 'bg-slate-55 dark:bg-dark-950/50 border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-dark-950 hover:text-primary-500 dark:hover:text-gray-300'
                            }`}
                    >
                        <ChefHat size={28} strokeWidth={role === 'kitchen' ? 3 : 2} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Cuisine</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('cashier')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 ${role === 'cashier'
                            ? 'bg-primary-500 dark:bg-primary-600 border-primary-500 dark:border-primary-500 text-white shadow-xl scale-[1.02]'
                            : 'bg-slate-55 dark:bg-dark-950/50 border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-dark-950 hover:text-primary-500 dark:hover:text-gray-300'
                            }`}
                    >
                        <ShieldCheck size={28} strokeWidth={role === 'cashier' ? 3 : 2} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Caissier</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 hover:-translate-y-1 ${role === 'admin'
                            ? 'bg-primary-500 dark:bg-primary-600 border-primary-500 dark:border-primary-500 text-white shadow-xl scale-[1.02]'
                            : 'bg-slate-55 dark:bg-dark-950/50 border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-dark-950 hover:text-primary-500 dark:hover:text-gray-300'
                            }`}
                    >
                        <ShieldCheck size={28} strokeWidth={role === 'admin' ? 3 : 2} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Admin</span>
                    </button>
                </div>

                {/* Login Form */}
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div className="relative group">
                            <input
                                type="text"
                                required
                                disabled={loading}
                                className="block w-full rounded-2xl border-2 border-clair-border dark:border-dark-800 bg-white/80 dark:bg-dark-950/80 px-5 py-4 text-clair-dark dark:text-white placeholder-gray-450 dark:placeholder-gray-500 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                                placeholder={`Identifiant ${role === 'waiter' ? 'Serveur' : role === 'kitchen' ? 'Cuisine' : role === 'cashier' ? 'Caissier' : 'Admin'}`}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                        <div className="relative group">
                            <input
                                type="password"
                                required
                                disabled={loading}
                                className="block w-full rounded-2xl border-2 border-clair-border dark:border-dark-800 bg-white/80 dark:bg-dark-950/80 px-5 py-4 text-clair-dark dark:text-white placeholder-gray-450 dark:placeholder-gray-500 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                                placeholder="Mot de passe"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-full text-lg font-black uppercase tracking-widest text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform active:scale-95 ${loading ? 'bg-gray-600 cursor-not-allowed' : 'bg-primary-500 hover:bg-primary-600 shadow-primary-500/20'
                            }`}
                    >
                        {loading ? 'Connexion...' : 'Se Connecter'}
                    </button>
                </form>
            </div>

            {/* Footer / Copyright */}
            <div className="absolute bottom-6 text-center w-full text-slate-600 dark:text-slate-400 text-xs font-bold uppercase tracking-widest opacity-80">
                &copy; 2026 Restro Tetouan POS v2.0
            </div>
        </div>
    );
};

export default Login;
