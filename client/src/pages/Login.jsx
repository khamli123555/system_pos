import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { UtensilsCrossed, ShieldCheck, User, ChefHat, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeToggle } from '../components/ThemeToggle';

const ROLES = [
    {
        id: 'waiter',
        label: 'Serveur',
        icon: User,
        gradient: 'from-brand to-brand-600',
        glow: '0 0 24px rgba(99, 102, 241, 0.45)', // Indigo
        ring: 'ring-brand/40',
    },
    {
        id: 'kitchen',
        label: 'Cuisine',
        icon: ChefHat,
        gradient: 'from-accent to-accent-600',
        glow: '0 0 24px rgba(16, 185, 129, 0.45)', // Emerald
        ring: 'ring-accent/40',
    },
    {
        id: 'cashier',
        label: 'Caissier',
        icon: UtensilsCrossed,
        gradient: 'from-blue-500 to-blue-600',
        glow: '0 0 24px rgba(59, 130, 246, 0.45)', // Blue
        ring: 'ring-blue-500/40',
    },
    {
        id: 'admin',
        label: 'Admin',
        icon: ShieldCheck,
        gradient: 'from-slate-600 to-slate-700',
        glow: '0 0 24px rgba(71, 85, 105, 0.45)', // Slate
        ring: 'ring-slate-500/40',
    },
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

    // Redirect if already authenticated
    useEffect(() => {
        if (user) {
            if (user.role === 'kitchen')  navigate('/kitchen');
            else if (user.role === 'admin')   navigate('/dashboard');
            else if (user.role === 'cashier') navigate('/cashier');
            else navigate('/pos');
        }
    }, [user, navigate]);

    // Auto-fill demo credentials
    useEffect(() => {
        const c = DEMO_CREDS[role];
        if (c) { setUsername(c.user); setPassword(c.pass); }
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
        <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden bg-light-bg dark:bg-dark-900 transition-colors duration-200">

            {/* ── Theme toggle ── */}
            <div className="absolute top-4 right-4 z-50">
                <ThemeToggle />
            </div>

            {/* ── Animated background ── */}
            <div className="pointer-events-none absolute inset-0">
                {/* Noise texture */}
                <div className="absolute inset-0 opacity-[0.025]"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'1\'/%3E%3C/svg%3E")' }}
                />
                {/* Color orb — brand */}
                <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-brand/10 blur-[100px] animate-pulse" />
                {/* Color orb — gold */}
                <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-gold/8 blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
                {/* Grid overlay */}
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '48px 48px' }}
                />
            </div>

            {/* ── Card ── */}
            <div className="relative z-10 w-full max-w-md animate-fade-in">

                {/* Brand header */}
                <div className="flex flex-col items-center mb-8">
                    <div
                        className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeRole.gradient} flex items-center justify-center mb-5 transition-all duration-500`}
                        style={{ boxShadow: activeRole.glow }}
                    >
                        <UtensilsCrossed className="text-white" size={28} strokeWidth={2} />
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">
                        POS <span className="text-brand">NTT</span>
                    </h1>
                    <p className="text-dark-300 text-sm mt-2 font-medium tracking-wide">
                        Système de point de vente — Maroc
                    </p>
                </div>

                {/* Glassmorphism card */}
                <div className="rounded-3xl border border-light-border dark:border-white/8 bg-light-surface/90 dark:bg-dark-800/70 backdrop-blur-2xl shadow-2xl p-8 transition-colors duration-200">

                    {/* Role selector */}
                    <p className="text-[10px] font-black text-light-muted dark:text-dark-400 uppercase tracking-[0.15em] mb-3 text-center">
                        Sélectionner votre rôle
                    </p>
                    <div className="grid grid-cols-4 gap-2 mb-7">
                        {ROLES.map(r => {
                            const Icon = r.icon;
                            const isActive = role === r.id;
                            return (
                                <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setRole(r.id)}
                                    className={`relative flex flex-col items-center justify-center gap-2 py-4 rounded-2xl border text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                                        isActive
                                            ? `bg-gradient-to-br ${r.gradient} border-transparent text-white ring-2 ${r.ring} ring-offset-2 ring-offset-bg-surface dark:ring-offset-dark-800`
                                            : 'border-light-border dark:border-white/8 text-light-muted dark:text-dark-400 hover:border-brand/30 hover:text-light-text dark:hover:text-dark-300 hover:bg-light-card dark:hover:bg-dark-750'
                                    }`}
                                    style={isActive ? { boxShadow: r.glow } : undefined}
                                >
                                    <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                                    <span className="text-[10px]">{r.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Divider with role name */}
                    <div className="relative flex items-center gap-3 mb-6">
                        <div className="flex-1 h-px bg-white/8" />
                        <span className="text-[10px] font-bold text-light-muted dark:text-dark-400 uppercase tracking-widest whitespace-nowrap">
                            Connexion {activeRole.label}
                        </span>
                        <div className="flex-1 h-px bg-white/8" />
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username */}
                        <div>
                            <label className="text-[10px] font-bold text-light-muted dark:text-dark-400 mb-1.5 block uppercase tracking-widest">
                                Identifiant
                            </label>
                            <input
                                type="text"
                                required
                                disabled={loading}
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Nom d'utilisateur"
                                className="w-full bg-light-card dark:bg-dark-900/80 border border-light-border dark:border-white/8 rounded-xl px-4 py-4 text-light-text dark:text-white placeholder-light-muted dark:placeholder-dark-400 text-base focus:outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20 transition-all disabled:opacity-40"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="text-[10px] font-bold text-light-muted dark:text-dark-400 mb-1.5 block uppercase tracking-widest">
                                Mot de passe
                            </label>
                            <div className="relative">
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    required
                                    disabled={loading}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••••"
                                    className="w-full bg-light-card dark:bg-dark-900/80 border border-light-border dark:border-white/8 rounded-xl px-4 py-4 pr-12 text-light-text dark:text-white placeholder-light-muted dark:placeholder-dark-500 text-base focus:outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20 transition-all disabled:opacity-40"
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPass(p => !p)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-300 transition-colors"
                                >
                                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit CTA */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 py-3.5 rounded-xl bg-brand text-white font-black uppercase tracking-widest text-sm shadow-brand hover:bg-brand-500 active:bg-brand-600 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            style={{ boxShadow: '0 4px 24px rgba(252,92,101,0.4)' }}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                                    </svg>
                                    Connexion en cours...
                                </span>
                            ) : 'Se Connecter →'}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="text-center text-light-muted dark:text-dark-400 text-[10px] mt-6 font-medium uppercase tracking-widest">
                    &copy; 2026 POS NTT · Tous droits réservés
                </p>
            </div>
        </div>
    );
};

export default Login;
