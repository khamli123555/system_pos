import React, { useState } from 'react';
import axios from 'axios';
import { X, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminAuthorizationModal = ({ isOpen, onClose, onSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await axios.post('http://localhost:5000/api/auth/verify-admin', {
                username,
                password
            });

            if (res.data.success) {
                toast.success("Autorisation Admin Accordée");
                onSuccess();
                onClose();
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Autorisation échouée");
            toast.error("Échec de l'autorisation");
        } finally {
            setLoading(false);
            // Clear fields on close or success? Maybe keep for retry but clear sensitive on success.
            if (!loading) setPassword('');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200 transition-colors">
            <div className="w-full max-w-md bg-white dark:bg-dark-900 rounded-2xl shadow-2xl overflow-hidden transform transition-all scale-100 border border-clair-border dark:border-dark-800">
                <div className="bg-red-600 p-4 flex justify-between items-center transition-colors">
                    <div className="flex items-center gap-2 text-white">
                        <Lock size={20} />
                        <h2 className="font-bold text-lg uppercase tracking-wide">Autorisation Requise</h2>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm text-center transition-colors">
                        Cette action nécessite l'approbation d'un administrateur. Veuillez saisir vos identifiants.
                    </p>

                    {error && (
                        <div className="mb-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl flex items-center gap-2 text-sm transition-colors">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 transition-colors">Nom d'utilisateur Admin</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-dark-950 border border-gray-200 dark:border-dark-800 rounded-xl px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/30 transition-all font-bold text-gray-800 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                placeholder="Admin"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1 transition-colors">Mot de passe</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-dark-950 border border-gray-200 dark:border-dark-800 rounded-xl px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/30 transition-all font-bold text-gray-800 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl font-bold text-gray-500 dark:text-gray-400 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-dark-800 dark:hover:text-white transition-colors"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-900/20 transition-all active:scale-95 ${loading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {loading ? 'Vérification...' : (
                                <>
                                    <CheckCircle size={18} />
                                    Confirmer
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminAuthorizationModal;
