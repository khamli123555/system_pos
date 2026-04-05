import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { UtensilsCrossed, ShieldCheck, User, ChefHat, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLES = [
    { id: 'waiter',  label: 'Serveur',  icon: User,         color: 'from-orange-500 to-amber-500',  glow: 'shadow-orange-500/30' },
    { id: 'kitchen', label: 'Cuisine',  icon: ChefHat,      color: 'from-red-500 to-orange-500',     glow: 'shadow-red-500/30' },
    { id: 'cashier', label: 'Caissier', icon: UtensilsCrossed, color: 'from-blue-500 to-cyan-400', glow: 'shadow-blue-500/30' },
    { id: 'admin',   label: 'Admin',    icon: ShieldCheck,  color: 'from-violet-500 to-purple-500', glow: 'shadow-violet-500/30' },
];

const DEMO_CREDS = {
    waiter:  { user: 'waiter1',  pass: 'password123' },
    kitchen: { user: 'kitchen1', pass: 'password123' },
    cashier: { user: 'cashier1', pass: 'password123' },
    admin:   { user: 'admin1',   pass: 'password123' },
};

const Login = () => {
    const [role, setRole]         = useState('waiter');
    const [username, setUsername] = useState('waiter1');
    const [password, setPassword] = useState('password123');
    const [loading, setLoading]   = useState(false);
    const [showPass, setShowPass] = useState(false);

    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();

    // Redirect if already logged in
    useEffect(() => {
        if (user) {
            if (user.role === 'kitchen') navigate('/kitchen');
            else if (user.role === 'admin') navigate('/dashboard');
            else if (user.role === 'cashier') navigate('/cashier');
            else navigate('/pos');
        }
    }, [user, navigate]);

    // Auto-fill demo credentials on role change
    useEffect(() => {
        const creds = DEMO_CREDS[role];
        if (creds) { setUsername(creds.user); setPassword(creds.pass); }
    }, [role]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const u = await login(username, password);
            toast.success(`Bienvenue, ${u.username} !`);
            if (u.role === 'kitchen')  navigate('/kitchen');
            else if (u.role === 'admin')   navigate('/dashboard');
            else if (u.role === 'cashier') navigate('/cashier');
            else navigate('/pos');
        } catch {
            toast.error('Identifiants incorrects. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    const activeRole = ROLES.find(r => r.id === role);

    return (
        <div className="min-h-screen bg-[#0F1117] flex items-center justify-center px-4 py-12 relative overflow-hidden">

            {/* Animated gradient orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-[#FF6B2B]/10 blur-[120px] animate-pulse" />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-violet-500/8 blur-[120px] animate-pulse" style={{ animationDelay: '1.5s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[#FF6B2B]/5 blur-[100px]" />
            </div>

            {/* Grid pattern overlay */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.03]"
                style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
            />

            {/* Card */}
            <div className="relative z-10 w-full max-w-md">

                {/* Logo + Brand */}
                <div className="flex flex-col items-center mb-8">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeRole.color} flex items-center justify-center shadow-2xl ${activeRole.glow} transition-all duration-500 mb-5`}>
                        <UtensilsCrossed className="text-white" size={30} strokeWidth={2} />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">
                        POS <span className="text-[#FF6B2B]">NTT</span>
                    </h1>
                    <p className="text-slate-400 text-sm mt-1 font-medium">Système de Point de Vente</p>
                </div>

                {/* Glassmorphism card */}
                <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl shadow-2xl p-8">

                    {/* Role Selector */}
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 text-center">Choisir votre rôle</p>
                    <div className="grid grid-cols-4 gap-2 mb-8">
                        {ROLES.map(r => {
                            const Icon = r.icon;
                            const isActive = role === r.id;
                            return (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setRole(r.id)}
                                    className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border text-xs font-bold uppercase tracking-wider transition-all duration-300 ${isActive
                                        ? `bg-gradient-to-br ${r.color} border-transparent text-white shadow-xl ${r.glow}`
                                        : 'border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300 hover:bg-white/5'
                                    }`}
                                >
                                    <Icon size={18} strokeWidth={isActive ? 2.5 : 1.5} />
                                    <span className="text-[9px]">{r.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-400 mb-1.5 block uppercase tracking-wider">Identifiant</label>
                            <input
                                type="text"
                                required
                                disabled={loading}
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Nom d'utilisateur"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-1 focus:ring-[#FF6B2B]/50 transition-all disabled:opacity-40"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-400 mb-1.5 block uppercase tracking-wider">Mot de passe</label>
                            <div className="relative">
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    required
                                    disabled={loading}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••••"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-11 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-[#FF6B2B] focus:ring-1 focus:ring-[#FF6B2B]/50 transition-all disabled:opacity-40"
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPass(p => !p)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#FF6B2B] to-amber-500 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-[#FF6B2B]/30 hover:shadow-[#FF6B2B]/50 hover:from-[#ff7a3d] hover:to-amber-400 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                                    </svg>
                                    Connexion...
                                </span>
                            ) : 'Se Connecter'}
                        </button>
                    </form>
                </div>

                <p className="text-center text-slate-600 text-xs mt-6 font-medium">
                    &copy; 2026 POS NTT — Système de Restauration
                </p>
            </div>
        </div>
    );
};

export default Login;
