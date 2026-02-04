import { useState, useEffect } from 'react';
import axios from 'axios';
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
            const res = await axios.get('http://localhost:5000/api/orders');
            setOrders(Array.isArray(res.data) ? res.data : []); // Store all orders safely
        } catch (err) {
            console.error(err);
        }
    };

    // Safe calculations with filtering
    const filteredOrders = Array.isArray(orders) ? orders.filter(o => {
        if (o.status !== 'paid') return false;

        const orderDate = new Date(o.createdAt).setHours(0, 0, 0, 0);
        const start = new Date(startDate).setHours(0, 0, 0, 0);
        const end = new Date(endDate).setHours(0, 0, 0, 0);

        return orderDate >= start && orderDate <= end;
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
        <div className="min-h-screen bg-emerald-950 text-gray-100 p-8 font-sans">
            <div className="flex items-center justify-between mb-10 bg-emerald-900/30 p-5 rounded-2xl border border-emerald-800/30 backdrop-blur-md shadow-2xl">
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-800 p-3 rounded-xl uppercase">
                        <BarChart className="text-orange-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-widest text-emerald-400">Rapports de Vente</h1>
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-tighter italic">Analyse des revenus journaliers</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={exportToPDF}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold transition-all shadow-lg active:scale-95"
                    >
                        <Download size={18} /> Exporter PDF
                    </button>
                    <div className="flex items-center gap-3 bg-emerald-900/60 p-2 rounded-xl border border-emerald-700/30">
                        <div className="flex items-center gap-2 bg-emerald-950/50 px-3 py-2 rounded-lg border border-emerald-800/30 hover:border-emerald-500/50 transition-colors">
                            <span className="text-[10px] font-bold text-emerald-500 uppercase">Du</span>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-transparent text-xs font-bold uppercase text-white outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
                            />
                        </div>
                        <span className="text-emerald-500 font-bold">-</span>
                        <div className="flex items-center gap-2 bg-emerald-950/50 px-3 py-2 rounded-lg border border-emerald-800/30 hover:border-emerald-500/50 transition-colors">
                            <span className="text-[10px] font-bold text-emerald-500 uppercase">Au</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-transparent text-xs font-bold uppercase text-white outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:hover:opacity-100"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                <div className="rounded-2xl bg-emerald-900/20 border border-emerald-800/40 p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <DollarSign size={80} className="text-orange-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-orange-500/10 p-2 rounded-lg text-orange-500"><DollarSign size={20} /></div>
                        <span className="text-[10px] font-black uppercase text-emerald-500 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full"><ArrowUpRight size={10} /> +12%</span>
                    </div>
                    <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest">Revenu Total</p>
                    <p className="text-3xl font-black text-white italic mt-1">{totalRevenue.toFixed(0)} <span className="text-sm">MAD</span></p>
                </div>

                <div className="rounded-2xl bg-emerald-900/20 border border-emerald-800/40 p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <TrendingUp size={80} className="text-emerald-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-500"><Package size={20} /></div>
                        <span className="text-[10px] font-black uppercase text-emerald-500 flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full"><ArrowUpRight size={10} /> +5%</span>
                    </div>
                    <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest">Nombre de Commandes</p>
                    <p className="text-3xl font-black text-white italic mt-1">{paidOrders.length} <span className="text-sm uppercase not-italic opacity-50 font-bold tracking-tighter">Commandes</span></p>
                </div>

                <div className="rounded-2xl bg-emerald-900/20 border border-emerald-800/40 p-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <Receipt size={80} className="text-emerald-500" />
                    </div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="bg-emerald-800 p-2 rounded-lg text-emerald-300"><Receipt size={20} /></div>
                    </div>
                    <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest">Panier Moyen</p>
                    <p className="text-3xl font-black text-white italic mt-1">{paidOrders.length > 0 ? (totalRevenue / paidOrders.length).toFixed(0) : 0} <span className="text-sm">MAD</span></p>
                </div>
            </div>

            <div className="rounded-2xl bg-emerald-900/20 border border-emerald-800/40 shadow-24 overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-emerald-800/20 bg-emerald-900/10">
                    <h2 className="text-lg font-black uppercase tracking-widest text-white">Transactions Récentes</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-emerald-900/40 text-emerald-500 text-[10px] font-black uppercase tracking-widest border-b border-emerald-800/30">
                                <th className="px-8 py-5">ID Commande</th>
                                <th className="px-8 py-5">Date & Heure</th>
                                <th className="px-8 py-5">Table</th>
                                <th className="px-8 py-5">Type</th>
                                <th className="px-8 py-5">Montant</th>
                                <th className="px-8 py-5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-800/20">
                            {paidOrders.map(order => (
                                <tr key={order.id} className="hover:bg-emerald-800/10 transition-colors group">
                                    <td className="px-8 py-5 font-black text-emerald-400 italic tracking-widest">#{order.id}</td>
                                    <td className="px-8 py-5 text-gray-400 font-bold text-xs">{new Date(order.createdAt).toLocaleString()}</td>
                                    <td className="px-8 py-5 text-gray-200 font-bold uppercase text-xs">Table {order.table_number}</td>
                                    <td className="px-8 py-5">
                                        <span className="bg-emerald-950 p-1.5 rounded text-[10px] font-black uppercase text-emerald-600 border border-emerald-900">{order.order_type}</span>
                                    </td>
                                    <td className="px-8 py-5 font-black text-white italic">{parseFloat(order.total_amount).toFixed(0)} <span className="text-[10px]">MAD</span></td>
                                    <td className="px-8 py-5">
                                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1.5 w-fit">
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
