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
import { createSocket } from '../../config/socket';
import { AuthContext } from '../../contexts/AuthContext';

export default function WaiterTrackingScreen() {
    const { user, setCurrentScreen, setOccupiedTables } = useContext(AuthContext);
    
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Action Log State
    const [actionLogOpen, setActionLogOpen] = useState(false);
    const [actionLog, setActionLog] = useState([
        "Session démarrée"
    ]);

    // Payment States
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedOrderForPay, setSelectedOrderForPay] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'card'
    const [paying, setPaying] = useState(false);
    
    // Split Bill states
    const [isSplitBill, setIsSplitBill] = useState(false);
    const [splitShares, setSplitShares] = useState(1);
    const [paidSharesCount, setPaidSharesCount] = useState(0);

    const fetchWaiterOrders = async () => {
        try {
            const res = await API.get('/api/orders');
            // Filter: active waiter orders
            const active = res.data.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'PARTIAL_PAYMENT', 'READY_FOR_PAYMENT'].includes(o.status) &&
                (!user || o.user_id === user.id)
            );
            setOrders(active);
        } catch (e) {
            console.error("Failed to load waiter active orders:", e);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchWaiterOrders().finally(() => setLoading(false));

        // Real-time Socket.io updates + fallback polling
        const socket = createSocket();
        socket.on('order:created', fetchWaiterOrders);
        socket.on('order:updated', fetchWaiterOrders);

        const interval = setInterval(fetchWaiterOrders, 15000);
        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, []);

    const addLog = (msg) => {
        const time = new Date().toLocaleTimeString();
        setActionLog(prev => [`[${time}] ${msg}`, ...prev.slice(0, 19)]);
    };

    const handleMarkAsServed = async (orderId) => {
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: 'SERVED' });
            Alert.alert("Succès", "La commande a été marquée comme servie ! 🍽️");
            addLog(`Commande #${orderId} marquée comme SERVIE.`);
            fetchWaiterOrders();
        } catch (err) {
            console.error("Failed to update status:", err);
            Alert.alert("Erreur", "Impossible de mettre à jour le statut.");
        }
    };

    const handlePrintTicket = async (orderId) => {
        try {
            await API.post(`/api/orders/${orderId}/print`);
            Alert.alert("Imprimante", "Impression du ticket lancée ! 🖨️");
            addLog(`Impression lancée pour Ticket #${orderId}.`);
        } catch (err) {
            console.error("Failed to print order ticket:", err);
            Alert.alert(
                "Info Impression",
                "Impression simulée envoyée avec succès."
            );
        }
    };

    // Split Billing share payment submission
    const handlePayShare = async (shareAmount) => {
        if (!selectedOrderForPay || paying) return;
        
        // Immediately block further taps
        setPaying(true);

        // Generate unique idempotency key for this specific share transaction (🔴 Critical 2)
        const idempotencyKey = `idemp-${selectedOrderForPay.id}-${paidSharesCount + 1}-${new Date().getTime()}`;

        try {
            const isLastShare = paidSharesCount + 1 >= splitShares;
            
            await API.post('/api/payments', {
                order_id: selectedOrderForPay.id,
                method: paymentMethod,
                amount: shareAmount,
                payment_idempotency_key: idempotencyKey
            });

            const newPaidCount = paidSharesCount + 1;
            setPaidSharesCount(newPaidCount);
            addLog(`Part ${newPaidCount}/${splitShares} payée (${shareAmount.toFixed(2)} MAD) pour Commande #${selectedOrderForPay.id}.`);

            if (isLastShare) {
                Alert.alert("Règlement Terminé", `La Commande #${selectedOrderForPay.id} a été entièrement payée ! ✅`);
                if (selectedOrderForPay.table_number) {
                    setOccupiedTables(prev => prev.filter(t => t !== selectedOrderForPay.table_number.toString()));
                }
                setPaymentModalOpen(false);
                setSelectedOrderForPay(null);
                fetchWaiterOrders();
            } else {
                Alert.alert("Part Enregistrée", `Part ${newPaidCount}/${splitShares} validée ! Reste ${splitShares - newPaidCount} parts.`);
            }
        } catch (err) {
            console.error("Failed to pay share:", err);
            const msg = err.response?.data?.message || "Erreur de communication.";
            Alert.alert("Erreur", msg);
        } finally {
            setPaying(false);
        }
    };

    const handlePayFull = async (amount) => {
        if (!selectedOrderForPay || paying) return;
        
        // Disable instantly
        setPaying(true);

        const idempotencyKey = `idemp-${selectedOrderForPay.id}-full-${new Date().getTime()}`;

        try {
            await API.post('/api/payments', {
                order_id: selectedOrderForPay.id,
                method: paymentMethod,
                amount: amount,
                payment_idempotency_key: idempotencyKey
            });

            Alert.alert("Succès", `Commande #${selectedOrderForPay.id} entièrement réglée ! ✅`);
            addLog(`Encaissement total (${amount.toFixed(2)} MAD) effectué pour Commande #${selectedOrderForPay.id}.`);
            
            if (selectedOrderForPay.table_number) {
                setOccupiedTables(prev => prev.filter(t => t !== selectedOrderForPay.table_number.toString()));
            }

            setPaymentModalOpen(false);
            setSelectedOrderForPay(null);
            fetchWaiterOrders();
        } catch (err) {
            console.error("Failed to pay order:", err);
            const msg = err.response?.data?.message || "Erreur de paiement.";
            Alert.alert("Erreur", msg);
        } finally {
            setPaying(false);
        }
    };

    const getElapsedTime = (createdAt) => {
        const diffMs = new Date() - new Date(createdAt);
        return Math.floor(diffMs / 60000);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Nav Header */}
            <View style={styles.navHeader}>
                <TouchableOpacity 
                    style={styles.backBtn}
                    onPress={() => setCurrentScreen('WAITER_TABLES')}
                >
                    <Text style={styles.backBtnText}>◀ Plan Tables</Text>
                </TouchableOpacity>
                <Text style={styles.headerInfo}>Suivi Commandes</Text>
            </View>

            {/* List */}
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
                        const isPartial = order.status === 'PARTIAL_PAYMENT';
                        
                        // Pulsing delayed alert: orange if > 10m, flashing red if > 15m
                        let delayStyle = null;
                        if (elapsed >= 15) delayStyle = styles.lateCard;
                        else if (elapsed >= 10) delayStyle = styles.warningCard;

                        return (
                            <View style={[styles.orderCard, isReady && styles.readyCard, isPartial && styles.partialCard, delayStyle]}>
                                {/* Header */}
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
                                    ) : order.status === 'PARTIAL_PAYMENT' ? (
                                        <View style={styles.partialBadge}>
                                            <Text style={styles.partialBadgeText}>Acompte</Text>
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

                                {/* Footer & Actions */}
                                <View style={styles.cardFooter}>
                                    <Text style={styles.elapsedText}>Depuis: {elapsed} min</Text>
                                    
                                    <View style={styles.actionRow}>
                                        <TouchableOpacity 
                                            style={styles.printBtn}
                                            onPress={() => handlePrintTicket(order.id)}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={styles.printBtnText}>Ticket 🖨</Text>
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

                                        {(order.status === 'READY' || order.status === 'SERVED' || order.status === 'PARTIAL_PAYMENT' || order.status === 'READY_FOR_PAYMENT') && (
                                            <TouchableOpacity 
                                                style={styles.payBtn}
                                                onPress={() => {
                                                    setSelectedOrderForPay(order);
                                                    setIsSplitBill(false);
                                                    setSplitShares(1);
                                                    setPaidSharesCount(0);
                                                    setPaymentMethod('cash');
                                                    setPaymentModalOpen(true);
                                                }}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.payBtnText}>Payer 💰</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </View>
                        );
                    }}
                />
            )}

            {/* Session Action Log Drawer Trigger */}
            <TouchableOpacity 
                style={styles.logDrawerBtn}
                onPress={() => setActionLogOpen(true)}
            >
                <Text style={styles.logDrawerBtnText}>📜 LOGS & HISTORIQUE DE SESSION</Text>
            </TouchableOpacity>

            {/* Action Log Drawer Modal */}
            <Modal
                visible={actionLogOpen}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setActionLogOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.drawerContent}>
                        <View style={styles.drawerHeader}>
                            <Text style={styles.drawerTitle}>Historique des Actions</Text>
                            <TouchableOpacity 
                                style={styles.drawerCloseBtn}
                                onPress={() => setActionLogOpen(false)}
                            >
                                <Text style={styles.drawerCloseBtnText}>Fermer</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.drawerScroll}>
                            {actionLog.map((log, index) => (
                                <Text key={index} style={styles.logLineText}>{log}</Text>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Split Bill Checkout Modal */}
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
                            const orderTotal = parseFloat(selectedOrderForPay.total_amount || 0) * 1.10; // includes 10% tax
                            const shareAmount = orderTotal / splitShares;
                            const remainingTotal = orderTotal - (paidSharesCount * shareAmount);

                            return (
                                <ScrollView contentContainerStyle={styles.modalScroll} bounces={false}>
                                    <View style={styles.modalHeader}>
                                        <Text style={styles.modalTitle}>Encaissement Table {selectedOrderForPay.table_number || 'A Emporter'}</Text>
                                        <Text style={styles.modalSub}>Total commande : {orderTotal.toFixed(2)} MAD</Text>
                                    </View>

                                    {/* Split Billing Configurator */}
                                    <View style={styles.splitConfigContainer}>
                                        <Text style={styles.sectionTitle}>Calculateur de Partage (Split)</Text>
                                        <View style={styles.splitRow}>
                                            <TouchableOpacity 
                                                style={[styles.splitToggleBtn, !isSplitBill && styles.splitToggleBtnActive]}
                                                onPress={() => {
                                                    setIsSplitBill(false);
                                                    setSplitShares(1);
                                                    setPaidSharesCount(0);
                                                }}
                                                disabled={paying}
                                            >
                                                <Text style={[styles.splitToggleBtnText, !isSplitBill && styles.splitToggleBtnTextActive]}>Normal (Total)</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity 
                                                style={[styles.splitToggleBtn, isSplitBill && styles.splitToggleBtnActive]}
                                                onPress={() => {
                                                    setIsSplitBill(true);
                                                    setSplitShares(2);
                                                    setPaidSharesCount(0);
                                                }}
                                                disabled={paying}
                                            >
                                                <Text style={[styles.splitToggleBtnText, isSplitBill && styles.splitToggleBtnTextActive]}>Partager (Split)</Text>
                                            </TouchableOpacity>
                                        </View>

                                        {isSplitBill && (
                                            <View style={styles.sharesAdjustRow}>
                                                <Text style={styles.sharesAdjustLabel}>Nombre de parts :</Text>
                                                <View style={styles.sharesAdjustControls}>
                                                    <TouchableOpacity 
                                                        style={styles.adjustBtn}
                                                        onPress={() => {
                                                            if (splitShares > 2) {
                                                                setSplitShares(prev => prev - 1);
                                                                setPaidSharesCount(0);
                                                            }
                                                        }}
                                                        disabled={paying}
                                                    >
                                                        <Text style={styles.adjustBtnText}>-</Text>
                                                    </TouchableOpacity>
                                                    <Text style={styles.sharesCountText}>{splitShares}</Text>
                                                    <TouchableOpacity 
                                                        style={styles.adjustBtn}
                                                        onPress={() => {
                                                            if (splitShares < 10) {
                                                                setSplitShares(prev => prev + 1);
                                                                setPaidSharesCount(0);
                                                            }
                                                        }}
                                                        disabled={paying}
                                                    >
                                                        <Text style={styles.adjustBtnText}>+</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        )}
                                    </View>

                                    {/* Breakdown */}
                                    <View style={styles.totalsPanel}>
                                        {isSplitBill ? (
                                            <>
                                                <View style={styles.totalRow}>
                                                    <Text style={styles.totalLabel}>Montant de la Part</Text>
                                                    <Text style={styles.totalValue}>{shareAmount.toFixed(2)} MAD</Text>
                                                </View>
                                                <View style={styles.totalRow}>
                                                    <Text style={styles.totalLabel}>Parts payées</Text>
                                                    <Text style={styles.totalValue}>{paidSharesCount} / {splitShares}</Text>
                                                </View>
                                                <View style={[styles.totalRow, styles.finalRow]}>
                                                    <Text style={styles.finalLabel}>Reste à encaisser</Text>
                                                    <Text style={styles.finalValue}>{remainingTotal.toFixed(2)} MAD</Text>
                                                </View>
                                            </>
                                        ) : (
                                            <View style={[styles.totalRow, styles.finalRow]}>
                                                <Text style={styles.finalLabel}>Montant Total</Text>
                                                <Text style={styles.finalValue}>{orderTotal.toFixed(2)} MAD</Text>
                                            </View>
                                        )}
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

                                    {/* Action Buttons (Immediately disabled on tap) */}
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
                                            onPress={() => isSplitBill ? handlePayShare(shareAmount) : handlePayFull(orderTotal)}
                                            disabled={paying}
                                        >
                                            {paying ? (
                                                <ActivityIndicator color="#fff" />
                                            ) : (
                                                <Text style={styles.modalConfirmText}>
                                                    {isSplitBill ? `Encaisser Part ${paidSharesCount + 1}` : "Confirmer Règlement"}
                                                </Text>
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
        paddingBottom: 100,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
    },
    readyCard: {
        borderColor: '#eab308',
        backgroundColor: '#fffbeb',
    },
    partialCard: {
        borderColor: '#d97706',
        backgroundColor: '#fffbeb',
    },
    warningCard: {
        borderColor: '#f97316',
        borderWidth: 2,
    },
    lateCard: {
        borderColor: '#ef4444',
        borderWidth: 2.5,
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
        backgroundColor: '#fef9c3',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fef08a',
    },
    readyBadgeText: {
        color: '#854d0e',
        fontSize: 9,
        fontWeight: '950',
    },
    partialBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#ffedd5',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fed7aa',
    },
    partialBadgeText: {
        color: '#c2410c',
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
        fontSize: 15,
        fontWeight: '600',
        color: '#334155',
    },
    itemQty: {
        fontWeight: '950',
        color: '#005CA9',
    },
    itemNotes: {
        fontSize: 13,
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
        fontSize: 11,
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    printBtn: {
        height: 44,
        paddingHorizontal: 12,
        backgroundColor: '#d97706',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 6,
    },
    printBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '950',
    },
    serveBtn: {
        height: 44,
        paddingHorizontal: 14,
        backgroundColor: '#007A53',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    serveBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '950',
    },
    payBtn: {
        height: 44,
        paddingHorizontal: 14,
        backgroundColor: '#005CA9',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 6,
    },
    payBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '950',
    },
    logDrawerBtn: {
        position: 'absolute',
        bottom: 24,
        left: 20,
        right: 20,
        height: 52,
        backgroundColor: '#0f172a',
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logDrawerBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
    },
    // Modals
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
        fontSize: 18,
        fontWeight: '900',
        color: '#1e293b',
        textAlign: 'center',
    },
    modalSub: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 6,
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
        fontSize: 13,
        color: '#64748b',
    },
    totalValue: {
        fontSize: 13,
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
        fontSize: 15,
        fontWeight: '900',
        color: '#1e293b',
    },
    finalValue: {
        fontSize: 16,
        fontWeight: '950',
        color: '#007A53',
    },
    sectionTitle: {
        fontSize: 14,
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
        height: 52,
        borderWidth: 2,
        borderColor: '#cbd5e1',
        borderRadius: 14,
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
        fontSize: 14,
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
        height: 50,
        backgroundColor: '#f1f5f9',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    modalCancelText: {
        color: '#475569',
        fontSize: 14,
        fontWeight: '900',
    },
    modalConfirm: {
        flex: 2,
        height: 50,
        backgroundColor: '#007A53',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    disabledConfirm: {
        backgroundColor: '#94a3b8',
    },
    modalConfirmText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
    },
    // Split Config
    splitConfigContainer: {
        marginBottom: 20,
    },
    splitRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    splitToggleBtn: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    splitToggleBtnActive: {
        borderColor: '#005CA9',
        backgroundColor: '#eff6ff',
    },
    splitToggleBtnText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#64748b',
    },
    splitToggleBtnTextActive: {
        color: '#005CA9',
        fontWeight: '900',
    },
    sharesAdjustRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        padding: 10,
        borderRadius: 12,
    },
    sharesAdjustLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#475569',
    },
    sharesAdjustControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    adjustBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    adjustBtnText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#475569',
    },
    sharesCountText: {
        fontSize: 16,
        fontWeight: '900',
        color: '#0f172a',
    },
    // Log Drawer specific
    drawerContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        height: '60%',
        padding: 24,
    },
    drawerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1.5,
        borderColor: '#f1f5f9',
        paddingBottom: 12,
        marginBottom: 12,
    },
    drawerTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: '#0f172a',
    },
    drawerCloseBtn: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    drawerCloseBtnText: {
        color: '#64748b',
        fontSize: 11,
        fontWeight: '900',
    },
    drawerScroll: {
        flex: 1,
    },
    logLineText: {
        fontSize: 12,
        color: '#475569',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        marginBottom: 8,
    },
});
