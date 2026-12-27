import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { UtensilsCrossed, ShieldCheck, User, ChefHat, Wallet, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeToggle } from '../components/ThemeToggle';

const ROLES = [
    { id: 'waiter', label: 'Serveur', user: 'waiter1', icon: User },
    { id: 'kitchen', label: 'Cuisine', user: 'kitchen', icon: ChefHat },
    { id: 'cashier', label: 'Caissier', user: 'cashier1', icon: Wallet },
    { id: 'admin', label: 'Admin', user: 'admin', icon: ShieldCheck },
];

const Login = () => {
    const [role, setRole] = useState('waiter');
    const [username, setUsername] = useState('waiter1');
    const [password, setPassword] = useState('password123');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const selected = ROLES.find((r) => r.id === role);
        if (selected) {
            setUsername(selected.user);
            setPassword('password123');
        }
    }, [role]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(username, password);
            toast.success(`Bienvenue, ${username} !`);

            if (user.role === 'kitchen') navigate('/kitchen');
            else if (user.role === 'admin') navigate('/dashboard');
            else if (user.role === 'cashier') navigate('/cashier');
            else navigate('/pos');
        } catch (err) {
            toast.error('Identifiants incorrects');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen w-full bg-[#F7F5F0] dark:bg-[#0B0C0E] text-[#141413] dark:text-[#F4F3EF] transition-colors duration-300 overflow-hidden">
            {/* Ambient 2027 radial glows */}
            <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-amber-500/15 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />

            {/* Top-right Theme Toggle */}
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Left Editorial / Heritage Panel (Desktop) */}
            <div className="hidden lg:flex lg:w-[46%] relative flex-col justify-between p-12 bg-[#14161B] text-[#F4F3EF] border-r border-white/10 overflow-hidden">
                <div className="absolute inset-0 bg-moroccan-watermark opacity-60 pointer-events-none" />
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-zellij" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                        <UtensilsCrossed size={22} />
                    </div>
                    <div>
                        <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">Tetouan Hospitality</span>
                        <p className="text-[11px] text-zinc-400">Suite POS &amp; Cuisine</p>
                    </div>
                </div>

                <div className="relative z-10 space-y-6 max-w-md">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-amber-300 backdrop-blur-md">
                        <Sparkles size={13} />
                        <span>Service Intelligent • Temps Réel</span>
                    </div>
                    <h1 className="font-serif text-5xl xl:text-6xl font-semibold leading-[1.08] tracking-tight text-white">
                        L&apos;art culinaire de <span className="italic text-amber-400">Tétouan</span>, orchestré avec précision.
                    </h1>
                    <p className="text-sm leading-relaxed text-zinc-400">
                        Prise de commande tactile, synchronisation cuisine instantanée et encaissement fluide dans une interface pensée pour le service moderne.
                    </p>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-zinc-500">
                    <span>&copy; 2027 Resto Tetouan</span>
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        Système Opérationnel
                    </span>
                </div>
            </div>

            {/* Right Login Form Panel */}
            <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 relative z-10">
                <div className="w-full max-w-md space-y-8 animate-slide-up">
                    {/* Mobile Brand Header */}
                    <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                        <div className="lg:hidden mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                            <UtensilsCrossed size={24} />
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight">
                            Connexion Équipe
                        </h2>
                        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                            Sélectionnez votre poste pour accéder à votre espace de travail.
                        </p>
                    </div>

                    {/* Role Selector Pills */}
                    <div className="grid grid-cols-4 gap-2.5 p-1.5 rounded-2xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.06]">
                        {ROLES.map((item) => {
                            const Icon = item.icon;
                            const active = role === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setRole(item.id)}
                                    className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                                        active
                                            ? 'bg-white dark:bg-[#1C1F26] text-[#141413] dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                                            : 'text-zinc-500 dark:text-zinc-400 hover:text-[#141413] dark:hover:text-white'
                                    }`}
                                >
                                    <Icon size={18} className={active ? 'text-amber-500' : ''} />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                Identifiant
                            </label>
                            <input
                                type="text"
                                required
                                disabled={loading}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Nom d'utilisateur"
                                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#14161B] px-4 py-3.5 text-sm font-medium placeholder-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition-all disabled:opacity-50"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                Mot de passe
                            </label>
                            <input
                                type="password"
                                required
                                disabled={loading}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#14161B] px-4 py-3.5 text-sm font-medium placeholder-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition-all disabled:opacity-50"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-[#141413] dark:bg-amber-500 text-white dark:text-[#0B0C0E] py-3.5 px-5 text-sm font-bold tracking-wide shadow-lg shadow-amber-500/10 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span>{loading ? 'Connexion en cours...' : 'Accéder au poste'}</span>
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
