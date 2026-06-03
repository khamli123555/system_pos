import React, { useState, useEffect, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TouchableOpacity, 
    FlatList, 
    ActivityIndicator, 
    SafeAreaView,
    Platform,
    Alert,
    Modal,
    ScrollView
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

export default function WaiterTrackingScreen() {
    const { user, setCurrentScreen, setOccupiedTables } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);

    // Payment States
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedOrderForPay, setSelectedOrderForPay] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'card'
    const [paying, setPaying] = useState(false);

    const fetchWaiterOrders = async () => {
        try {
            const res = await API.get('/api/orders');
            // Filter: show active waiter orders (Preparing, Ready, Served, Sent)
            const active = res.data.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED'].includes(o.status) &&
                (!user || o.user_id === user.id)
            );
            setOrders(active);
        } catch (e) {
            console.error("Failed to load waiter active orders:", e);
        }
    };

    const handleProcessPayment = async () => {
        if (!selectedOrderForPay) return;
        setPaying(true);
        try {
            await API.post('/api/payments', {
                order_id: selectedOrderForPay.id,
                method: paymentMethod,
                amount: selectedOrderForPay.total_amount
            });

            Alert.alert("Succès", `Commande #${selectedOrderForPay.id} payée par ${paymentMethod === 'cash' ? 'Espèces' : 'Carte'} ! ✅`);
            
            // Instantly free table locally
            if (selectedOrderForPay.table_number) {
                setOccupiedTables(prev => prev.filter(t => t !== selectedOrderForPay.table_number.toString()));
            }

            setPaymentModalOpen(false);
            setSelectedOrderForPay(null);
            fetchWaiterOrders();
        } catch (err) {
            console.error("Failed to process mobile payment:", err);
            const msg = err.response?.data?.message || "Impossible d'enregistrer le paiement.";
            Alert.alert("Erreur", msg);
        } finally {
            setPaying(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchWaiterOrders().finally(() => setLoading(false));

        // Real-time polling every 8s
        const interval = setInterval(fetchWaiterOrders, 8000);
        return () => clearInterval(interval);
    }, []);

    const handleMarkAsServed = async (orderId) => {
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: 'SERVED' });
            Alert.alert("Succès", "La commande a été marquée comme servie ! 🍽️");
            fetchWaiterOrders(); // Refresh list
        } catch (err) {
            console.error("Failed to update status:", err);
            Alert.alert("Erreur", "Impossible de mettre à jour le statut de la commande.");
        }
    };

    const handlePrintTicket = async (orderId) => {
        try {
            await API.post(`/api/orders/${orderId}/print`);
            Alert.alert("Imprimante", "Impression du ticket en cuisine lancée ! 🖨️");
        } catch (err) {
            console.error("Failed to print order ticket:", err);
            Alert.alert(
                "Info Impression",
                "L'impression a été envoyée au serveur local. Si l'imprimante est indisponible, l'impression a été simulée."
            );
        }
    };

    const getElapsedTime = (createdAt) => {
        const diffMs = new Date() - new Date(createdAt);
        return Math.floor(diffMs / 60000);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.navHeader}>
                <TouchableOpacity 
                    style={styles.backBtn}
                    onPress={() => setCurrentScreen('WAITER_TABLES')}
                >
                    <Text style={styles.backBtnText}>◀ Plan Tables</Text>
                </TouchableOpacity>
                <Text style={styles.headerInfo}>Suivi Commandes</Text>
            </View>

            {/* Orders List */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#d97706" />
                </View>
            ) : orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Aucune commande en cours</Text>
                    <TouchableOpacity 
                        style={styles.backBtnLarge}
                        onPress={() => setCurrentScreen('WAITER_TABLES')}
                    >
                        <Text style={styles.backBtnLargeText}>Prendre une Commande</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList 
                    data={orders}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContainer}
                    renderItem={({ item: order }) => {
                        const elapsed = getElapsedTime(order.createdAt);
                        const isReady = order.status === 'READY';
                        
                        return (
                            <View style={[styles.orderCard, isReady && styles.readyCard]}>
                                {/* Top info */}
                                <View style={styles.cardHeader}>
                                    <View>
                                        <Text style={styles.orderId}>Commande #{order.id}</Text>
                                        <Text style={styles.orderTable}>
                                            {order.table_number ? `🍽️ Table ${order.table_number}` : '🛍️ À Emporter'}
                                        </Text>
                                    </View>
                                    
                                    {/* Status Badge */}
                                    {order.status === 'READY' ? (
                                        <View style={styles.readyBadge}>
                                            <Text style={styles.readyBadgeText}>PRÊT ! 🔔</Text>
                                        </View>
                                    ) : order.status === 'PREPARING' || order.status === 'SENT_TO_KITCHEN' ? (
                                        <View style={styles.prepBadge}>
                                            <Text style={styles.prepBadgeText}>En Prep</Text>
                                        </View>
                                    ) : (
                                        <View style={styles.servedBadge}>
                                            <Text style={styles.servedBadgeText}>Servie</Text>
                                        </View>
                                    )}
                                </View>

                                {/* Items list */}
                                <View style={styles.itemsList}>
                                    {order.OrderItems?.map((item, idx) => (
                                        <View key={idx} style={styles.itemRow}>
                                            <Text style={styles.itemText}>
                                                <Text style={styles.itemQty}>{item.quantity}x</Text> {item.Product?.name}
                                            </Text>
                                            {item.notes ? (
                                                <Text style={styles.itemNotes}>↳ {item.notes}</Text>
                                            ) : null}
                                        </View>
                                    ))}
                                </View>

                                {/* Bottom info & action buttons */}
                                <View style={styles.cardFooter}>
                                    <Text style={styles.elapsedText}>Depuis: {elapsed} min</Text>
                                    
                                    <View style={styles.actionRow}>
                                        <TouchableOpacity 
                                            style={styles.printBtn}
                                            onPress={() => handlePrintTicket(order.id)}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={styles.printBtnText}>Ticket 🖨️</Text>
                                        </TouchableOpacity>

                                        {isReady ? (
                                            <TouchableOpacity 
                                                style={styles.serveBtn}
                                                onPress={() => handleMarkAsServed(order.id)}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.serveBtnText}>Servir 🍽️</Text>
                                            </TouchableOpacity>
                                        ) : null}

                                        {(order.status === 'READY' || order.status === 'SERVED') && (
                                            <TouchableOpacity 
                                                style={styles.payBtn}
                                                onPress={() => {
                                                    setSelectedOrderForPay(order);
                                                    setPaymentMethod('cash');
                                                    setPaymentModalOpen(true);
                                                }}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.payBtnText}>Encaisser 💰</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>
                        );
                    }}
                />
            )}

            {/* Payment Modal */}
            <Modal
                visible={paymentModalOpen}
                animationType="slide"
                transparent={true}
                onRequestClose={() => {
                    if (!paying) {
                        setPaymentModalOpen(false);
                        setSelectedOrderForPay(null);
                    }
                }}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {selectedOrderForPay && (() => {
                            const orderSubTotal = selectedOrderForPay.OrderItems?.reduce((sum, item) => sum + (parseFloat(item.price_at_time || item.price || 0) * item.quantity), 0) || 0;
                            const orderVat = orderSubTotal * 0.10;
                            const orderTotal = orderSubTotal + orderVat;

                            return (
                                <ScrollView contentContainerStyle={styles.modalScroll} bounces={false}>
                                    <View style={styles.modalHeader}>
                                        <Text style={styles.modalTitle}>Encaissement Table {selectedOrderForPay.table_number || 'A Emporter'}</Text>
                                        <Text style={styles.modalSub}>
                                            Ticket: {selectedOrderForPay.ticket_number || `#${selectedOrderForPay.id}`}
                                        </Text>
                                    </View>

                                    {/* Items list */}
                                    <View style={styles.billItemsList}>
                                        {selectedOrderForPay.OrderItems?.map((item, idx) => (
                                            <View key={idx} style={styles.billItemRow}>
                                                <Text style={styles.billItemQtyText}>{item.quantity}x {item.Product?.name || 'Produit'}</Text>
                                                <Text style={styles.billItemPriceText}>
                                                    {(parseFloat(item.price_at_time || item.price || 0) * item.quantity).toFixed(2)} MAD
                                                </Text>
                                            </View>
                                        ))}
                                    </View>

                                    {/* Breakdown */}
                                    <View style={styles.totalsPanel}>
                                        <View style={styles.totalRow}>
                                            <Text style={styles.totalLabel}>Sous-Total</Text>
                                            <Text style={styles.totalValue}>{orderSubTotal.toFixed(2)} MAD</Text>
                                        </View>
                                        <View style={styles.totalRow}>
                                            <Text style={styles.totalLabel}>TVA (10%)</Text>
                                            <Text style={styles.totalValue}>{orderVat.toFixed(2)} MAD</Text>
                                        </View>
                                        <View style={[styles.totalRow, styles.finalRow]}>
                                            <Text style={styles.finalLabel}>Total à Payer</Text>
                                            <Text style={styles.finalValue}>{orderTotal.toFixed(2)} MAD</Text>
                                        </View>
                                    </View>

                                    {/* Payment Method Selector */}
                                    <Text style={styles.sectionTitle}>Mode de Règlement</Text>
                                    <View style={styles.methodContainer}>
                                        <TouchableOpacity 
                                            style={[styles.methodCard, paymentMethod === 'cash' && styles.activeMethod]}
                                            onPress={() => setPaymentMethod('cash')}
                                            disabled={paying}
                                        >
                                            <Text style={[styles.methodLabel, paymentMethod === 'cash' && styles.activeMethodText]}>💵 Espèces</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity 
                                            style={[styles.methodCard, paymentMethod === 'card' && styles.activeMethod]}
                                            onPress={() => setPaymentMethod('card')}
                                            disabled={paying}
                                        >
                                            <Text style={[styles.methodLabel, paymentMethod === 'card' && styles.activeMethodText]}>💳 Carte Bancaire</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Action Buttons */}
                                    <View style={styles.modalButtonsRow}>
                                        <TouchableOpacity 
                                            style={styles.modalCancel}
                                            onPress={() => {
                                                setPaymentModalOpen(false);
                                                setSelectedOrderForPay(null);
                                            }}
                                            disabled={paying}
                                        >
                                            <Text style={styles.modalCancelText}>Annuler</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity 
                                            style={[styles.modalConfirm, paying && styles.disabledConfirm]}
                                            onPress={handleProcessPayment}
                                            disabled={paying}
                                        >
                                            {paying ? (
                                                <ActivityIndicator color="#fff" />
                                            ) : (
                                                <Text style={styles.modalConfirmText}>Confirmer Règlement</Text>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </ScrollView>
                            );
                        })()}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fafaf9',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 36 : 12,
        paddingBottom: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderColor: '#e2e8f0',
    },
    backBtn: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#f1f5f9',
        borderRadius: 10,
    },
    backBtnText: {
        fontSize: 11,
        fontWeight: '900',
        color: '#005CA9',
        textTransform: 'uppercase',
    },
    headerInfo: {
        fontSize: 12,
        fontWeight: '900',
        color: '#007A53',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#94a3b8',
        fontStyle: 'italic',
        marginBottom: 20,
    },
    backBtnLarge: {
        paddingHorizontal: 24,
        paddingVertical: 14,
        backgroundColor: '#005CA9',
        borderRadius: 20,
    },
    backBtnLargeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    listContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 30,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    readyCard: {
        borderColor: '#007A53',
        backgroundColor: '#007A53/[0.01]',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1.5,
        borderColor: '#f1f5f9',
        paddingBottom: 10,
        marginBottom: 10,
    },
    orderId: {
        fontSize: 14,
        fontWeight: '900',
        color: '#1e293b',
        textTransform: 'uppercase',
    },
    orderTable: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#005CA9',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    readyBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#ecfdf5',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#a7f3d0',
    },
    readyBadgeText: {
        color: '#047857',
        fontSize: 9,
        fontWeight: '950',
    },
    prepBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#eff6ff',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#bfdbfe',
    },
    prepBadgeText: {
        color: '#1d4ed8',
        fontSize: 9,
        fontWeight: '950',
    },
    servedBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#f1f5f9',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#cbd5e1',
    },
    servedBadgeText: {
        color: '#475569',
        fontSize: 9,
        fontWeight: '950',
    },
    itemsList: {
        marginBottom: 14,
    },
    itemRow: {
        marginBottom: 8,
    },
    itemText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
    itemQty: {
        fontWeight: '950',
        color: '#005CA9',
    },
    itemNotes: {
        fontSize: 14,
        color: '#d97706',
        fontWeight: 'bold',
        fontStyle: 'italic',
        marginTop: 2,
        paddingLeft: 10,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderColor: '#f1f5f9',
        paddingTop: 10,
    },
    elapsedText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    printBtn: {
        height: 54,
        paddingHorizontal: 16,
        backgroundColor: '#d97706',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
        shadowColor: '#d97706',
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 1,
    },
    printBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
        textTransform: 'uppercase',
    },
    serveBtn: {
        height: 54,
        paddingHorizontal: 20,
        backgroundColor: '#007A53',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#007A53',
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 2,
    },
    serveBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
        textTransform: 'uppercase',
    },
    payBtn: {
        height: 54,
        paddingHorizontal: 20,
        backgroundColor: '#005CA9',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        shadowColor: '#005CA9',
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 2,
    },
    payBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
        textTransform: 'uppercase',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        maxHeight: '90%',
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    },
    modalScroll: {
        padding: 24,
    },
    modalHeader: {
        marginBottom: 20,
        borderBottomWidth: 1.5,
        borderColor: '#f1f5f9',
        paddingBottom: 16,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: '#1e293b',
        textAlign: 'center',
    },
    modalSub: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 6,
    },
    billItemsList: {
        marginBottom: 20,
    },
    billItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: '#f8fafc',
    },
    billItemQtyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
        flex: 1,
    },
    billItemPriceText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    totalsPanel: {
        backgroundColor: '#f8fafc',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 4,
    },
    totalLabel: {
        fontSize: 14,
        color: '#64748b',
    },
    totalValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    finalRow: {
        borderTopWidth: 1,
        borderColor: '#e2e8f0',
        paddingTop: 10,
        marginTop: 8,
    },
    finalLabel: {
        fontSize: 18,
        fontWeight: '900',
        color: '#1e293b',
    },
    finalValue: {
        fontSize: 20,
        fontWeight: '950',
        color: '#007A53',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: '#1e293b',
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    methodContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 28,
    },
    methodCard: {
        flex: 1,
        height: 58,
        borderWidth: 2,
        borderColor: '#cbd5e1',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 6,
        backgroundColor: '#fff',
    },
    activeMethod: {
        borderColor: '#005CA9',
        backgroundColor: '#eff6ff',
    },
    methodLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#64748b',
    },
    activeMethodText: {
        color: '#005CA9',
        fontWeight: '950',
    },
    modalButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalCancel: {
        flex: 1,
        height: 54,
        backgroundColor: '#f1f5f9',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    modalCancelText: {
        color: '#475569',
        fontSize: 16,
        fontWeight: '900',
    },
    modalConfirm: {
        flex: 2,
        height: 54,
        backgroundColor: '#007A53',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        shadowColor: '#007A53',
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
    },
    disabledConfirm: {
        backgroundColor: '#94a3b8',
        shadowOpacity: 0,
        elevation: 0,
    },
    modalConfirmText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '950',
    },
});
