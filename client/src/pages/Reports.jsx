import { useState, useEffect } from 'react';
import API from '../config/api';
import { BarChart, DollarSign, Calendar, TrendingUp, ArrowUpRight, ArrowDownRight, Download, ShoppingBag, Package, Receipt } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {
    const [orders, setOrders] = useState([]);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]); // Default to today

    useEffect(() => {
        fetchOrders(); // Renamed from fetchPayments
    }, []);

    const fetchOrders = async () => { // Renamed from fetchPayments
        try {
            const res = await API.get('/api/orders');
            setOrders(Array.isArray(res.data) ? res.data : []); // Store all orders safely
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

    // Use filteredOrders for all calculations below
    const paidOrders = filteredOrders; // maintain existing variable name for minimal refactor, or rename below
    const totalRevenue = filteredOrders.reduce((sum, order) => {
        const amount = parseFloat(order.total_amount);
        return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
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

            paidOrders.forEach(order => { // Use paidOrders for the table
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
                headStyles: { fillColor: [16, 185, 129] } // Emerald-500
            });

            doc.save(`rapport_ventes_${startDate}_${endDate}.pdf`);
            toast.success("Rapport PDF exporté !");
        } catch (error) {
            console.error("PDF Export Error:", error);
            toast.error("Échec de l'export PDF");
        }
    };

    return (
        <div className="min-h-screen bg-clair-cream dark:bg-dark-950 text-clair-dark dark:text-gray-100 p-8 font-sans transition-colors duration-300">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 bg-white dark:bg-dark-900/30 p-5 rounded-2xl border border-clair-border dark:border-dark-800 backdrop-blur-md shadow-sm dark:shadow-2xl transition-colors">
                <div className="flex items-center gap-4">
                    <div className="bg-orange-100 dark:bg-emerald-800 p-3 rounded-xl uppercase">
                        <BarChart className="text-orange-500 dark:text-orange-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-widest text-orange-600 dark:text-emerald-400">Rapports de Vente</h1>
                        <p className="text-xs text-orange-400 dark:text-emerald-500 font-bold uppercase tracking-tighter italic">Analyse journalière</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
                    <button
                        onClick={exportToPDF}
                        className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white px-4 py-3 sm:py-2 rounded-xl font-bold transition-all shadow-md active:scale-95"
                    >
                        <Download size={18} /> <span className="sm:hidden">PDF</span><span className="hidden sm:inline">Exporter PDF</span>
                    </button>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-clair-card dark:bg-emerald-900/60 p-2 rounded-xl border border-clair-border dark:border-dark-800 transition-colors w-full sm:w-auto">
                        <div className="flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-dark-900/50 px-3 py-2 rounded-lg border border-clair-border dark:border-dark-800 hover:border-orange-300 dark:hover:border-emerald-500/50 transition-colors flex-1">
                            <span className="text-[10px] font-bold text-orange-500 dark:text-emerald-500 uppercase">Du</span>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-transparent text-xs font-bold uppercase text-clair-dark dark:text-white outline-none cursor-pointer w-full text-right sm:text-left [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert"
                            />
                        </div>
                        <span className="hidden sm:inline text-orange-500 dark:text-emerald-500 font-bold">-</span>
                        <div className="flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-emerald-950/50 px-3 py-2 rounded-lg border border-clair-border dark:border-dark-800 hover:border-orange-300 dark:hover:border-emerald-500/50 transition-colors flex-1">
                            <span className="text-[10px] font-bold text-orange-500 dark:text-emerald-500 uppercase">Au</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-transparent text-xs font-bold uppercase text-clair-dark dark:text-white outline-none cursor-pointer w-full text-right sm:text-left [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                <div className="rounded-2xl bg-white dark:bg-emerald-900/20 border border-clair-border dark:border-dark-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <DollarSign size={80} className="text-orange-400 dark:text-orange-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-orange-100 dark:bg-orange-500/10 p-2 rounded-lg text-orange-600 dark:text-orange-500"><DollarSign size={20} /></div>
                        <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-500 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-500/10 px-2 py-1 rounded-full"><ArrowUpRight size={10} /> +12%</span>
                    </div>
                    <p className="text-gray-500 dark:text-emerald-600 text-[10px] font-black uppercase tracking-widest">Revenu Total</p>
                    <p className="text-3xl font-black text-clair-dark dark:text-white italic mt-1">{totalRevenue.toFixed(0)} <span className="text-sm">MAD</span></p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-emerald-900/20 border border-clair-border dark:border-dark-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <TrendingUp size={80} className="text-emerald-200 dark:text-emerald-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-emerald-100 dark:bg-emerald-500/10 p-2 rounded-lg text-emerald-600 dark:text-emerald-500"><Package size={20} /></div>
                        <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-500 flex items-center gap-1 bg-emerald-100 dark:bg-emerald-500/10 px-2 py-1 rounded-full"><ArrowUpRight size={10} /> +5%</span>
                    </div>
                    <p className="text-gray-500 dark:text-emerald-600 text-[10px] font-black uppercase tracking-widest">Nombre de Commandes</p>
                    <p className="text-3xl font-black text-clair-dark dark:text-white italic mt-1">{paidOrders.length} <span className="text-sm uppercase not-italic opacity-50 font-bold tracking-tighter">Commandes</span></p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-emerald-900/20 border border-clair-border dark:border-dark-800 p-6 shadow-md dark:shadow-xl relative overflow-hidden group transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <Receipt size={80} className="text-blue-200 dark:text-emerald-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-100 dark:bg-emerald-800 p-2 rounded-lg text-blue-600 dark:text-emerald-300"><Receipt size={20} /></div>
                    </div>
                    <p className="text-gray-500 dark:text-emerald-600 text-[10px] font-black uppercase tracking-widest">Panier Moyen</p>
                    <p className="text-3xl font-black text-clair-dark dark:text-white italic mt-1">{paidOrders.length > 0 ? (totalRevenue / paidOrders.length).toFixed(0) : 0} <span className="text-sm">MAD</span></p>
                </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-emerald-900/20 border border-clair-border dark:border-dark-800 overflow-hidden shadow-md dark:shadow-2xl transition-colors">
                <div className="p-6 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-emerald-900/10 transition-colors">
                    <h2 className="text-lg font-black uppercase tracking-widest text-clair-dark dark:text-white">Transactions Récentes</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead>
                            <tr className="bg-clair-card dark:bg-emerald-900/40 text-orange-600 dark:text-emerald-500 text-[10px] font-black uppercase tracking-widest border-b border-clair-border dark:border-dark-800 transition-colors">
                                <th className="px-8 py-5">ID Commande</th>
                                <th className="px-8 py-5">Date & Heure</th>
                                <th className="px-8 py-5">Table</th>
                                <th className="px-8 py-5">Type</th>
                                <th className="px-8 py-5">Montant</th>
                                <th className="px-8 py-5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-clair-border/50 dark:divide-emerald-800/20 transition-colors">
                            {paidOrders.map(order => (
                                <tr key={order.id} className="hover:bg-orange-50 dark:hover:bg-emerald-800/10 transition-colors group">
                                    <td className="px-8 py-5 font-black text-orange-600 dark:text-emerald-400 italic tracking-widest">#{order.id}</td>
                                    <td className="px-8 py-5 text-gray-500 dark:text-gray-400 font-bold text-xs">{new Date(order.createdAt).toLocaleString()}</td>
                                    <td className="px-8 py-5 text-clair-dark dark:text-gray-200 font-bold uppercase text-xs">Table {order.table_number}</td>
                                    <td className="px-8 py-5">
                                        <span className="bg-orange-100 dark:bg-emerald-950 p-1.5 rounded text-[10px] font-black uppercase text-orange-600 dark:text-emerald-600 border border-orange-200 dark:border-emerald-900 transition-colors">{order.order_type}</span>
                                    </td>
                                    <td className="px-8 py-5 font-black text-clair-dark dark:text-white italic">{parseFloat(order.total_amount).toFixed(0)} <span className="text-[10px]">MAD</span></td>
                                    <td className="px-8 py-5">
                                        <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase flex items-center gap-1.5 w-fit transition-colors">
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
