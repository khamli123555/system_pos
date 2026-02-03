import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Utensils, ShieldCheck, User, ChefHat } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
    const [role, setRole] = useState('waiter'); // 'waiter' | 'admin' | 'kitchen'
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

            if (username === 'kitchen') {
                navigate('/kitchen');
            } else if (username === 'admin') {
                navigate('/dashboard'); // or /pos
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
        <div className="flex min-h-screen items-center justify-center bg-dark-950 px-4 py-12 relative overflow-hidden">
            {/* Background Blob Effects */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[100px] animate-blob"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-orange-600/20 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>

            <div className="w-full max-w-2xl space-y-8 rounded-3xl bg-dark-900/80 backdrop-blur-xl border border-white/10 p-12 shadow-2xl relative z-10 transition-all">

                {/* Header */}
                <div className="flex flex-col items-center">
                    <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 shadow-lg shadow-orange-900/20 mb-6">
                        <Utensils className="h-10 w-10 text-white" />
                    </div>
                    <h2 className="text-center text-4xl font-black text-white uppercase tracking-tight">System POS</h2>
                    <p className="mt-3 text-center text-base text-gray-400 font-medium">Connectez-vous à votre espace</p>
                </div>

                {/* Role Selector */}
                <div className="grid grid-cols-3 gap-4 mt-8">
                    <button
                        type="button"
                        onClick={() => setRole('waiter')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 ${role === 'waiter'
                                ? 'bg-emerald-600 border-emerald-500 text-white shadow-xl scale-[1.02]'
                                : 'bg-dark-950/50 border-white/5 text-gray-500 hover:bg-dark-950 hover:text-gray-300 hover:border-white/10'
                            }`}
                    >
                        <User size={28} strokeWidth={role === 'waiter' ? 3 : 2} />
                        <span className="text-xs font-black uppercase tracking-widest">Serveur</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('kitchen')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 ${role === 'kitchen'
                                ? 'bg-orange-600 border-orange-500 text-white shadow-xl scale-[1.02]'
                                : 'bg-dark-950/50 border-white/5 text-gray-500 hover:bg-dark-950 hover:text-gray-300 hover:border-white/10'
                            }`}
                    >
                        <ChefHat size={28} strokeWidth={role === 'kitchen' ? 3 : 2} />
                        <span className="text-xs font-black uppercase tracking-widest">Cuisine</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 ${role === 'admin'
                                ? 'bg-purple-600 border-purple-500 text-white shadow-xl scale-[1.02]'
                                : 'bg-dark-950/50 border-white/5 text-gray-500 hover:bg-dark-950 hover:text-gray-300 hover:border-white/10'
                            }`}
                    >
                        <ShieldCheck size={28} strokeWidth={role === 'admin' ? 3 : 2} />
                        <span className="text-xs font-black uppercase tracking-widest">Admin</span>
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
                                className="block w-full rounded-xl border border-white/10 bg-dark-950 px-5 py-4 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder={`Identifiant ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>
                        <div className="relative group">
                            <input
                                type="password"
                                required
                                disabled={loading}
                                className="block w-full rounded-xl border border-white/10 bg-dark-950 px-5 py-4 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="Mot de passe"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-xl text-lg font-black uppercase tracking-widest text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all transform active:scale-95 ${loading ? 'bg-gray-600 cursor-not-allowed' : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400'
                            }`}
                    >
                        {loading ? 'Connexion...' : 'Se Connecter'}
                    </button>
                </form>
            </div>

            {/* Footer / Copyright */}
            <div className="absolute bottom-6 text-center w-full text-gray-600 text-xs font-medium uppercase tracking-widest opacity-50">
                &copy; 2026 POS System v2.0
            </div>
        </div>
    );
};

export default Login;
