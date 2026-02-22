import React, { useState, useEffect } from 'react';
import { X, Save, Upload } from 'lucide-react';

const AdminModal = ({ isOpen, onClose, title, onSubmit, initialData = {}, fields = [] }) => {
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (isOpen) {
            setFormData(initialData || {});
        }
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'file' ? files[0] : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-fade-in transition-colors duration-300">
            <div className="w-full max-w-lg bg-white dark:bg-dark-900 rounded-3xl border border-clair-border dark:border-dark-800 shadow-2xl flex flex-col max-h-[90vh] animate-scale-in transition-colors">

                <div className="flex items-center justify-between p-6 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-dark-900/50 flex-shrink-0 transition-colors">
                    <h2 className="text-xl font-black text-clair-dark dark:text-white uppercase tracking-tight">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-clair-dark dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 custom-scrollbar flex-1">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {fields.map((field) => (
                            <div key={field.name} className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block ml-1">
                                    {field.label}
                                </label>

                                {field.type === 'select' ? (
                                    <select
                                        name={field.name}
                                        value={formData[field.name] || ''}
                                        onChange={handleChange}
                                        className="w-full bg-white dark:bg-dark-950 border border-clair-border dark:border-dark-800 rounded-xl px-4 py-3 text-clair-dark dark:text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                        required={field.required}
                                    >
                                        <option value="">Sélectionner...</option>
                                        {field.options.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : field.type === 'file' ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-center w-full">
                                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-clair-border dark:border-dark-800 border-dashed rounded-xl cursor-pointer bg-white dark:bg-dark-950 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors">
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-gray-500 dark:text-gray-400">
                                                    <Upload size={24} className="mb-2" />
                                                    <p className="text-xs font-bold uppercase tracking-wider">
                                                        {formData[field.name]?.name || "Choisir une image"}
                                                    </p>
                                                </div>
                                                <input
                                                    type="file"
                                                    name={field.name}
                                                    onChange={handleChange}
                                                    className="hidden"
                                                    accept="image/*"
                                                />
                                            </label>
                                        </div>
                                        {/* Preview for existing URL or new File */}
                                        {(typeof formData[field.name] === 'string' && formData[field.name]) && (
                                            <div className="text-xs text-center text-gray-400 dark:text-gray-500 truncate">Actuelle: {formData[field.name]}</div>
                                        )}
                                    </div>
                                ) : field.type === 'textarea' ? (
                                    <textarea
                                        name={field.name}
                                        value={formData[field.name] || ''}
                                        onChange={handleChange}
                                        className="w-full bg-white dark:bg-dark-950 border border-clair-border dark:border-dark-800 rounded-xl px-4 py-3 text-clair-dark dark:text-white focus:outline-none focus:border-emerald-500 transition-colors min-h-[100px]"
                                        placeholder={field.placeholder}
                                        required={field.required}
                                    />
                                ) : (
                                    <input
                                        type={field.type || 'text'}
                                        name={field.name}
                                        value={formData[field.name] || ''}
                                        onChange={handleChange}
                                        className="w-full bg-white dark:bg-dark-950 border border-clair-border dark:border-dark-800 rounded-xl px-4 py-3 text-clair-dark dark:text-white focus:outline-none focus:border-emerald-500 transition-colors"
                                        placeholder={field.placeholder}
                                        required={field.required}
                                        step={field.type === 'number' ? '0.01' : undefined}
                                    />
                                )}
                            </div>
                        ))}

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 px-4 rounded-xl border border-clair-border dark:border-dark-800 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-white transition-all bg-white dark:bg-transparent"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                className="flex-1 py-3 px-4 rounded-xl bg-accent-600 hover:bg-accent-500 text-white font-black uppercase tracking-wider shadow-lg shadow-accent-900/20 transition-all transform active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Save size={18} /> Enregistrer
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AdminModal;
