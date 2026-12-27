import { useState, useEffect } from 'react';
import API from '../config/api';
import { BarChart as BarChartIcon, DollarSign, Calendar, TrendingUp, ArrowUpRight, ArrowDownRight, Download, ShoppingBag, Package, Receipt, FileSpreadsheet } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import toast from 'react-hot-toast';

const Reports = () => {
    const [orders, setOrders] = useState([]);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]); // Default to today

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await API.get('/api/orders');
            setOrders(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
        }
    };

    // Safe calculations with filtering
    const filteredOrders = Array.isArray(orders) ? orders.filter(o => {
        if (o.status !== 'PAID' && o.status !== 'completed' && o.status !== 'paid') return false;

        const orderDate = new Date(o.createdAt);
        const yyyy = orderDate.getFullYear();
        const mm = String(orderDate.getMonth() + 1).padStart(2, '0');
        const dd = String(orderDate.getDate()).padStart(2, '0');
        const orderDateStr = `${yyyy}-${mm}-${dd}`;

        return orderDateStr >= startDate && orderDateStr <= endDate;
    }) : [];

    const paidOrders = filteredOrders;
    
    let totalRevenue = 0;
    const salesByCategoryMap = {};

    paidOrders.forEach(order => {
        const orderTotal = parseFloat(order.total_amount) || 0;
        totalRevenue += orderTotal;

        order.OrderItems?.forEach(item => {
            const catName = item.Product?.Category?.name || 'Autres';
            const itemTotal = parseFloat(item.price_at_time || 0) * (parseInt(item.quantity) || 1);
            salesByCategoryMap[catName] = (salesByCategoryMap[catName] || 0) + itemTotal;
        });
    });

    const categoryData = Object.keys(salesByCategoryMap).map(key => ({
        name: key,
        value: salesByCategoryMap[key]
    })).sort((a, b) => b.value - a.value);

    const totalOrders = paidOrders.length;
    const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;

    const exportToPDF = () => {
        try {
            const doc = new jsPDF();

            // Header
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text("Rapport de Ventes - Restro POS", 14, 22);

            doc.setFontSize(11);
            doc.setTextColor(100, 100, 100);
            doc.text(`Période: ${startDate} au ${endDate}`, 14, 30);
            doc.text(`Généré le: ${new Date().toLocaleString()} `, 14, 36);

            // Summary Cards
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Revenu Total: ${totalRevenue.toFixed(2)} MAD`, 14, 50);
            doc.text(`Commandes Payées: ${totalOrders} `, 14, 57);
            doc.text(`Panier Moyen: ${averageOrderValue.toFixed(2)} MAD`, 14, 64);

            // Orders Table
            const tableColumn = ["ID", "Date", "Table", "Type", "Total (MAD)", "Méthode"];
            const tableRows = [];

            paidOrders.forEach(order => {
                const orderData = [
                    order.id,
                    new Date(order.createdAt).toLocaleDateString(),
                    order.table_number || 'N/A',
                    order.order_type,
                    parseFloat(order.total_amount).toFixed(2),
                    order.payment_method || '-'
                ];
                tableRows.push(orderData);
            });

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 75,
                theme: 'grid',
                styles: { fontSize: 8 },
                headStyles: { fillColor: [0, 92, 169] } // Tetouan Blue #005CA9
            });

            doc.save(`rapport_ventes_${startDate}_${endDate}.pdf`);
            toast.success("Rapport PDF exporté !");
        } catch (error) {
            console.error("PDF Export Error:", error);
            toast.error("Échec de l'export PDF");
        }
    };

    const exportToCSV = () => {
        try {
            const headers = ["ID", "Date", "Heure", "Table", "Type", "Total (MAD)", "Methode"];
            const rows = paidOrders.map(order => [
                order.id,
                new Date(order.createdAt).toISOString().split('T')[0],
                new Date(order.createdAt).toLocaleTimeString(),
                order.table_number || 'N/A',
                order.order_type,
                parseFloat(order.total_amount).toFixed(2),
                order.payment_method || '-'
            ]);
            
            const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
                + headers.join(";") + "\n"
                + rows.map(e => e.join(";")).join("\n");
                
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `rapport_ventes_${startDate}_${endDate}.csv`);
            document.body.appendChild(link); // Required for FF
            link.click();
            link.remove();
            toast.success("Rapport CSV exporté !");
        } catch (error) {
            console.error("CSV Export Error:", error);
            toast.error("Échec de l'export CSV");
        }
    };

    return (
        <div className="h-full overflow-y-auto bg-moroccan-watermark dark:bg-slate-950 text-slate-800 dark:text-gray-100 p-8 font-sans relative transition-colors duration-300">
            {/* Top Zellij Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-3 bg-zellij z-30"></div>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 mt-4 bg-white dark:bg-slate-900 px-6 py-5 rounded-[2.5rem] border-2 border-slate-200 dark:border-slate-800 shadow-lg transition-colors gap-4">
                <div className="flex items-center gap-4">
<<<<<<< HEAD
                    <div className="bg-orange-100 dark:bg-emerald-800 p-3 rounded-xl uppercase">
                        <BarChartIcon className="text-orange-500 dark:text-orange-400" />
=======
                    <div className="bg-[#005CA9]/10 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-[#005CA9]">
                        <BarChart className="text-[#005CA9]" />
>>>>>>> fec5016
                    </div>
                    <div>
                        <h1 className="text-2xl font-serif font-black uppercase tracking-widest text-[#005CA9] dark:text-white">Rapports de Vente</h1>
                        <p className="text-xs text-[#007A53] dark:text-[#007A53] font-bold uppercase tracking-widest mt-1">Analyse journalière</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
<<<<<<< HEAD
                    <div className="flex gap-2">
                        <button
                            onClick={exportToPDF}
                            className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-4 py-3 sm:py-2 rounded-xl font-bold transition-all shadow-md active:scale-95"
                        >
                            <Download size={18} /> <span className="sm:hidden">PDF</span><span className="hidden sm:inline">PDF</span>
                        </button>
                        <button
                            onClick={exportToCSV}
                            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 dark:bg-accent-600 dark:hover:bg-accent-500 text-white px-4 py-3 sm:py-2 rounded-xl font-bold transition-all shadow-md active:scale-95"
                        >
                            <FileSpreadsheet size={18} /> <span className="sm:hidden">CSV</span><span className="hidden sm:inline">CSV</span>
                        </button>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-clair-card dark:bg-emerald-900/60 p-2 rounded-xl border border-clair-border dark:border-dark-800 transition-colors w-full sm:w-auto">
                        <div className="flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-dark-900/50 px-3 py-2 rounded-lg border border-clair-border dark:border-dark-800 hover:border-orange-300 dark:hover:border-emerald-500/50 transition-colors flex-1">
                            <span className="text-[10px] font-bold text-orange-500 dark:text-emerald-500 uppercase">Du</span>
=======
                    <button
                        onClick={exportToPDF}
                        className="flex items-center justify-center gap-2 bg-[#005CA9] hover:bg-[#004a8a] text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-md active:scale-95"
                    >
                        <Download size={18} /> <span className="sm:hidden">PDF</span><span className="hidden sm:inline">Exporter PDF</span>
                    </button>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 transition-colors w-full sm:w-auto">
                        <div className="flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-slate-900/50 px-3 py-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#005CA9] transition-colors flex-1">
                            <span className="text-[9px] font-black text-[#005CA9] uppercase">Du</span>
>>>>>>> fec5016
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-transparent text-xs font-black uppercase text-slate-800 dark:text-white outline-none cursor-pointer w-full text-right sm:text-left [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert"
                            />
                        </div>
                        <span className="hidden sm:inline text-[#005CA9] font-black">-</span>
                        <div className="flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-slate-900/50 px-3 py-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-800 hover:border-[#005CA9] transition-colors flex-1">
                            <span className="text-[9px] font-black text-[#005CA9] uppercase">Au</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-transparent text-xs font-black uppercase text-slate-800 dark:text-white outline-none cursor-pointer w-full text-right sm:text-left [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                <div className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
                    <div className="absolute top-4 right-4 p-4 rounded-full bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-[#005CA9] opacity-80 group-hover:scale-110 transition-all">
                        <DollarSign size={24} />
                    </div>
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Revenu Total</p>
                    <p className="text-3xl font-serif font-black text-[#005CA9] dark:text-white mt-1">
                        {totalRevenue.toFixed(0)}{' '}
                        <span className="text-sm font-serif font-black text-[#007A53]">MAD</span>
                    </p>
                </div>

                <div className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
                    <div className="absolute top-4 right-4 p-4 rounded-full bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-[#007A53] opacity-80 group-hover:scale-110 transition-all">
                        <TrendingUp size={24} />
                    </div>
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Nombre de Commandes</p>
                    <p className="text-3xl font-serif font-black text-[#007A53] dark:text-white mt-1">
                        {paidOrders.length}{' '}
                        <span className="text-xs font-sans font-black uppercase tracking-widest opacity-60">Commandes</span>
                    </p>
                </div>

                <div className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
                    <div className="absolute top-4 right-4 p-4 rounded-full bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 text-[#005CA9] opacity-80 group-hover:scale-110 transition-all">
                        <Receipt size={24} />
                    </div>
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Panier Moyen</p>
                    <p className="text-3xl font-serif font-black text-[#005CA9] dark:text-white mt-1">
                        {paidOrders.length > 0 ? (totalRevenue / paidOrders.length).toFixed(0) : 0}{' '}
                        <span className="text-sm font-serif font-black text-[#007A53]">MAD</span>
                    </p>
                </div>
            </div>

<<<<<<< HEAD
            {/* Ventes par Catégorie Chart */}
            <div className="mb-10 rounded-2xl bg-white dark:bg-emerald-900/10 border border-clair-border dark:border-dark-800 p-6 shadow-md dark:shadow-2xl">
                <h2 className="text-lg font-black uppercase tracking-widest text-clair-dark dark:text-white mb-6">Ventes par Catégorie</h2>
                <div className="h-80 w-full">
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-dark-800" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 'bold' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 'bold' }} tickFormatter={(value) => `${value} MAD`} />
                                <RechartsTooltip 
                                    cursor={{ fill: 'rgba(233, 69, 96, 0.1)' }} // Theme accent hover
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                                    formatter={(value) => [`${parseFloat(value).toFixed(2)} MAD`, 'Revenu']}
                                />
                                <Bar dataKey="value" fill="#E94560" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                         <div className="flex items-center justify-center h-full text-gray-400 font-bold uppercase tracking-widest text-sm">Aucune donnée disponible</div>
                    )}
                </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-emerald-900/20 border border-clair-border dark:border-dark-800 overflow-hidden shadow-md dark:shadow-2xl transition-colors">
                <div className="p-6 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-emerald-900/10 transition-colors">
                    <h2 className="text-lg font-black uppercase tracking-widest text-clair-dark dark:text-white">Transactions Récentes</h2>
=======
            <div className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg transition-colors">
                <div className="p-6 border-b-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/30 transition-colors">
                    <h2 className="text-lg font-serif font-black uppercase tracking-widest text-[#005CA9] dark:text-white">Transactions Récentes</h2>
>>>>>>> fec5016
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-[#007A53] text-[10px] font-black uppercase tracking-widest border-b-2 border-slate-200 dark:border-slate-800 transition-colors">
                                <th className="px-8 py-5">ID Commande</th>
                                <th className="px-8 py-5">Date & Heure</th>
                                <th className="px-8 py-5">Table</th>
                                <th className="px-8 py-5">Type</th>
                                <th className="px-8 py-5">Montant</th>
                                <th className="px-8 py-5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 transition-colors">
                            {paidOrders.map(order => (
                                <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors group">
                                    <td className="px-8 py-5 font-serif font-black text-[#005CA9] dark:text-[#005CA9] italic tracking-widest">#{order.id}</td>
                                    <td className="px-8 py-5 text-gray-500 dark:text-gray-400 font-bold text-xs">{new Date(order.createdAt).toLocaleString()}</td>
                                    <td className="px-8 py-5 text-slate-800 dark:text-gray-200 font-bold uppercase text-xs">Table {order.table_number}</td>
                                    <td className="px-8 py-5">
                                        <span className="bg-slate-50 dark:bg-slate-800 p-1.5 rounded-full text-[9px] font-black uppercase text-[#007A53] border border-slate-200 dark:border-slate-700 transition-colors">{order.order_type === 'takeaway' ? 'A Emporter' : 'Sur Place'}</span>
                                    </td>
                                    <td className="px-8 py-5 font-serif font-black text-[#005CA9] dark:text-white italic">{parseFloat(order.total_amount).toFixed(0)} <span className="text-[10px] text-[#007A53] font-black">MAD</span></td>
                                    <td className="px-8 py-5">
                                        <span className="rounded-full bg-slate-50 dark:bg-slate-800 px-3 py-1 text-[10px] font-black text-[#007A53] dark:text-[#007A53] border border-slate-200 dark:border-slate-700 uppercase flex items-center gap-1.5 w-fit transition-colors">
                                            <CheckCircle size={10} /> Validé
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// Simple utility to avoid missing import
const CheckCircle = ({ size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);

export default Reports;
