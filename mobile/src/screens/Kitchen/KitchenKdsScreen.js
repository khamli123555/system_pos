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
    useWindowDimensions,
    ScrollView,
    Vibration
} from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import API from '../../config/api';
import { createSocket } from '../../config/socket';
import { AuthContext } from '../../contexts/AuthContext';

export default function KitchenKdsScreen() {
    useKeepAwake(); // Prevent screen sleep in the kitchen console
    const { logout } = useContext(AuthContext);
    
    const { width } = useWindowDimensions();
    const [kdsTab, setKdsTab] = useState('TICKETS'); // 'TICKETS' | 'CUMULATIF'
    const numColumns = width < 600 ? 1 : width < 1000 ? 2 : width < 1400 ? 3 : 4;
    
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [prevOrderCount, setPrevOrderCount] = useState(0);
    const [newOrderHighlight, setNewOrderHighlight] = useState(false);
    
    // KDS Local Recall Queue (stored in component state, purely local UI)
    const [recalledOrders, setRecalledOrders] = useState([]);
    const [recentlyCompleted, setRecentlyCompleted] = useState([]);
    const [actionLog, setActionLog] = useState([]);
    
    // Performance KPIs
    const [kpiAveragePrep, setKpiAveragePrep] = useState(12); // default dummy/average
    const [kpiCompletedCount, setKpiCompletedCount] = useState(0);
    
    // Track busy status to disable buttons immediately
    const [submittingOrderIds, setSubmittingOrderIds] = useState([]);

    const fetchKitchenOrders = async () => {
        try {
            const res = await API.get('/api/orders');
            // Filter: active kitchen tickets (SENT_TO_KITCHEN or PREPARING)
            const active = res.data.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING'].includes(o.status)
            );
            
            // Check for new orders to trigger vibration and highlight alerts
            if (active.length > prevOrderCount && prevOrderCount > 0) {
                setNewOrderHighlight(true);
                // Trigger double vibration pattern for the chefs
                Vibration.vibrate([0, 500, 200, 500]);
                setTimeout(() => setNewOrderHighlight(false), 5000);
            }
            
            // Cleanup recently completed items if their status has changed to SERVED/PAID in DB
            const servedOrPaidIds = res.data
                .filter(o => ['SERVED', 'PAID', 'cancelled'].includes(o.status))
                .map(o => o.id);
                
            setRecentlyCompleted(prev => prev.filter(o => !servedOrPaidIds.includes(o.id)));
            setRecalledOrders(prev => prev.filter(o => !servedOrPaidIds.includes(o.id)));

            setPrevOrderCount(active.length);
            setOrders(active);
        } catch (e) {
            console.error("KDS failed to load orders:", e);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchKitchenOrders().finally(() => setLoading(false));

        // Real-time Socket.io updates + fallback polling
        const socket = createSocket();
        socket.on('order:created', fetchKitchenOrders);
        socket.on('order:updated', fetchKitchenOrders);

        const interval = setInterval(fetchKitchenOrders, 15000);
        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, [prevOrderCount]);

    const handleUpdateStatus = async (orderId, currentStatus, isRecalled = false) => {
        if (submittingOrderIds.includes(orderId)) return;
        
        // Immediately disable the button by marking it busy
        setSubmittingOrderIds(prev => [...prev, orderId]);
        
        const nextStatus = currentStatus === 'SENT_TO_KITCHEN' ? 'PREPARING' : 'READY';
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: nextStatus });
            
            // If ticket is marked READY, add it to our local "completed" queue so we can recall it
            if (nextStatus === 'READY') {
                const completedOrderObj = [...orders, ...recalledOrders].find(o => o.id === orderId);
                if (completedOrderObj) {
                    setRecentlyCompleted(prev => [completedOrderObj, ...prev.slice(0, 4)]);
                    // Remove from recalled if it was in the recalled list
                    if (isRecalled) {
                        setRecalledOrders(prev => prev.filter(o => o.id !== orderId));
                    }
                    setKpiCompletedCount(prev => prev + 1);
                    setActionLog(prev => [`Ticket #${orderId} marqué PRÊT`, ...prev.slice(0, 19)]);
                }
            } else if (nextStatus === 'PREPARING') {
                setActionLog(prev => [`Préparation commencée pour Ticket #${orderId}`, ...prev.slice(0, 19)]);
            }
            
            await fetchKitchenOrders();
        } catch (err) {
            console.error("KDS status transition failed:", err);
            Alert.alert("Erreur", "Impossible de mettre à jour le statut du ticket.");
        } finally {
            // Re-enable button
            setSubmittingOrderIds(prev => prev.filter(id => id !== orderId));
        }
    };

    // KDS Local Recall (Undo Action)
    const handleRecallOrder = (order) => {
        // Move from recentlyCompleted to recalledOrders
        setRecentlyCompleted(prev => prev.filter(o => o.id !== order.id));
        setRecalledOrders(prev => [...prev, order]);
        setActionLog(prev => [`Rappel (Recall) local du Ticket #${order.id}`, ...prev.slice(0, 19)]);
    };

    // Consolidated Sidebar Checklist logic (aggregating identical products)
    const getConsolidatedItems = () => {
        const itemTotals = {};
        const allActiveTickets = [...orders, ...recalledOrders];
        
        allActiveTickets.forEach(order => {
            order.OrderItems?.forEach(item => {
                const prodName = item.Product?.name || 'Inconnu';
                if (!itemTotals[prodName]) {
                    itemTotals[prodName] = { quantity: 0, category: item.Product?.Category?.name || 'Autre' };
                }
                itemTotals[prodName].quantity += item.quantity;
            });
        });
        
        return Object.entries(itemTotals).map(([name, data]) => ({
            name,
            quantity: data.quantity,
            category: data.category
        }));
    };

    const getElapsedTime = (createdAt) => {
        const diffMs = new Date() - new Date(createdAt);
        return Math.floor(diffMs / 60000);
    };

    const consolidatedList = getConsolidatedItems();
    const activeKdsQueue = [...recalledOrders, ...orders];

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header / Alarm Warning Banner */}
            <View style={[styles.header, newOrderHighlight && styles.alertHeader]}>
                <View>
                    <Text style={styles.title}>Cuisine Console (KDS)</Text>
                    <Text style={styles.subtitle}>
                        {newOrderHighlight ? "🚨 NOUVELLE COMMANDE REÇUE !" : `File d'attente : ${activeKdsQueue.length} Tickets`}
                    </Text>
                </View>

                {/* Dashboard Stats */}
                <View style={styles.kpiContainer}>
                    <View style={styles.kpiItem}>
                        <Text style={styles.kpiValue}>{activeKdsQueue.length}</Text>
                        <Text style={styles.kpiLabel}>Actifs</Text>
                    </View>
                    <View style={styles.kpiItem}>
                        <Text style={styles.kpiValue}>{kpiCompletedCount}</Text>
                        <Text style={styles.kpiLabel}>Prêts</Text>
                    </View>
                    <View style={styles.kpiItem}>
                        <Text style={styles.kpiValue}>{kpiAveragePrep}m</Text>
                        <Text style={styles.kpiLabel}>Moyenne</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                    <Text style={styles.logoutBtnText}>Quitter</Text>
                </TouchableOpacity>
            </View>

            {/* Mobile Tab Toggle */}
            {width < 800 && (
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tabButton, kdsTab === 'TICKETS' && styles.tabButtonActive]}
                        onPress={() => setKdsTab('TICKETS')}
                    >
                        <Text style={[styles.tabButtonText, kdsTab === 'TICKETS' && styles.tabButtonTextActive]}>
                            🎟️ Tickets ({activeKdsQueue.length})
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tabButton, kdsTab === 'CUMULATIF' && styles.tabButtonActive]}
                        onPress={() => setKdsTab('CUMULATIF')}
                    >
                        <Text style={[styles.tabButtonText, kdsTab === 'CUMULATIF' && styles.tabButtonTextActive]}>
                            📋 Cumulatif ({consolidatedList.length})
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Main Content Area */}
            <View style={[styles.mainContainer, { flexDirection: width < 800 ? 'column' : 'row' }]}>
                
                {/* Left Side: Tickets Queue */}
                {(width >= 800 || kdsTab === 'TICKETS') && (
                    <View style={[styles.queueWrapper, { borderRightWidth: width < 800 ? 0 : 2 }]}>
                        {loading ? (
                            <View style={styles.centerContainer}>
                                <ActivityIndicator size="large" color="#005CA9" />
                            </View>
                        ) : activeKdsQueue.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>👨‍🍳 Aucun ticket en attente !</Text>
                                <Text style={styles.emptySub}>Les commandes envoyées s'afficheront ici.</Text>
                            </View>
                        ) : (
                            <FlatList 
                                key={`kds-cols-${numColumns}`}
                                data={activeKdsQueue}
                                keyExtractor={(item, index) => `${item.id}-${index}`}
                                numColumns={numColumns}
                                contentContainerStyle={styles.queueContainer}
                                columnWrapperStyle={styles.row}
                                renderItem={({ item: order }) => {
                                    const elapsed = getElapsedTime(order.createdAt);
                                    const isLate = elapsed >= 15;
                                    const isWarning = elapsed >= 10 && elapsed < 15;
                                    const isPrep = order.status === 'PREPARING';
                                    const isRecalled = recalledOrders.some(o => o.id === order.id);
                                    const isSubmitting = submittingOrderIds.includes(order.id);

                                    return (
                                        <View style={[
                                            styles.ticketCard,
                                            isPrep && styles.prepTicketCard,
                                            isWarning && styles.warningTicketCard,
                                            isLate && styles.lateTicketCard,
                                            isRecalled && styles.recalledTicketCard,
                                            { width: numColumns === 1 ? '100%' : numColumns === 2 ? '48%' : numColumns === 3 ? '31%' : '23%' }
                                        ]}>
                                            {/* Ticket Header */}
                                            <View style={[
                                                styles.ticketHeader,
                                                isPrep ? styles.ticketHeaderPrep : isLate ? styles.ticketHeaderLate : styles.ticketHeaderDefault
                                            ]}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={styles.ticketId} numberOfLines={1}>
                                                        Ticket #{order.id} {isRecalled && "🔄"}
                                                    </Text>
                                                    <Text style={styles.ticketTable}>
                                                        {order.table_number ? `🍽️ Table ${order.table_number}` : '🛍️ À Emporter'}
                                                    </Text>
                                                </View>
                                                <View style={styles.timerBadge}>
                                                    <Text style={[styles.timerText, isLate && styles.lateTimerText]}>
                                                        ⏱️ {elapsed}m
                                                    </Text>
                                                </View>
                                            </View>

                                            {/* Waiter & Details */}
                                            <View style={styles.ticketMetaRow}>
                                                <Text style={styles.waiterText}>Serveur: {order.User?.username || "N/A"}</Text>
                                                <Text style={styles.timeText}>{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
                                            </View>

                                            {/* Items Scroll */}
                                            <ScrollView style={styles.itemsScroll} nestedScrollEnabled={true}>
                                                {order.OrderItems?.map((item, idx) => (
                                                    <View key={idx} style={styles.itemRow}>
                                                        <Text style={styles.itemTitle}>
                                                            <Text style={styles.itemQty}>{item.quantity}x</Text> {item.Product?.name}
                                                        </Text>
                                                        {item.notes ? (
                                                            <Text style={styles.itemChefNotes}>↳ {item.notes}</Text>
                                                        ) : null}
                                                    </View>
                                                ))}
                                            </ScrollView>

                                            {/* Action Button */}
                                            <TouchableOpacity 
                                                style={[
                                                    styles.statusBtn,
                                                    isPrep ? styles.statusReadyBtn : styles.statusPrepBtn,
                                                    isSubmitting && styles.statusBtnDisabled
                                                ]}
                                                onPress={() => handleUpdateStatus(order.id, order.status, isRecalled)}
                                                disabled={isSubmitting}
                                            >
                                                {isSubmitting ? (
                                                    <ActivityIndicator color="#fff" />
                                                ) : (
                                                    <Text style={styles.statusBtnText}>
                                                        {isPrep ? "✔ PRÊT POUR SERVICE" : "🔥 COMMENCER"}
                                                    </Text>
                                                )}
                                            </TouchableOpacity>
                                        </View>
                                    );
                                }}
                            />
                        )}
                    </View>
                )}

                {/* Right Side: Consolidated Sidebar Checklist */}
                {(width >= 800 || kdsTab === 'CUMULATIF') && (
                    <View style={[styles.sidebar, { width: width < 800 ? '100%' : '25%' }]}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.sidebarTitle}>📋 CUMULATIF DES CUISSONS</Text>
                            
                            {consolidatedList.length === 0 ? (
                                <View style={styles.emptySidebar}>
                                    <Text style={styles.emptySidebarText}>Aucune commande active</Text>
                                </View>
                            ) : (
                                <FlatList
                                    data={consolidatedList}
                                    keyExtractor={(item) => item.name}
                                    contentContainerStyle={styles.sidebarList}
                                    renderItem={({ item }) => (
                                        <View style={styles.sidebarCard}>
                                            <Text style={styles.sidebarCardQty}>{item.quantity}x</Text>
                                            <View style={styles.sidebarCardDetails}>
                                                <Text style={styles.sidebarCardName}>{item.name}</Text>
                                                <Text style={styles.sidebarCardCat}>{item.category}</Text>
                                            </View>
                                        </View>
                                    )}
                                />
                            )}
                        </View>

                        {/* Local Undo/Recall Section */}
                        <View style={styles.recallSection}>
                            <Text style={styles.recallTitle}>🔄 RAPPEL DE TICKET (UNDO)</Text>
                            {recentlyCompleted.length === 0 ? (
                                <Text style={styles.emptyRecallText}>Aucun ticket prêt récemment</Text>
                            ) : (
                                <ScrollView style={styles.recallScroll} nestedScrollEnabled={true}>
                                    {recentlyCompleted.map((order) => (
                                        <View key={order.id} style={styles.recallRow}>
                                            <Text style={styles.recallRowLabel}>Ticket #{order.id} (T.{order.table_number || 'Emp'})</Text>
                                            <TouchableOpacity 
                                                style={styles.recallBtn}
                                                onPress={() => handleRecallOrder(order)}
                                            >
                                                <Text style={styles.recallBtnText}>Annuler</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </ScrollView>
                            )}
                        </View>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    mainContainer: {
        flex: 1,
    },
    queueWrapper: {
        flex: 1,
    },
    sidebar: {
        backgroundColor: '#090d16',
        padding: 16,
        borderLeftWidth: 2,
        borderColor: '#1e293b',
        justifyContent: 'space-between',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f172a',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'android' ? 36 : 16,
        paddingBottom: 16,
        backgroundColor: '#090d16',
        borderBottomWidth: 2,
        borderColor: '#1e293b',
    },
    alertHeader: {
        backgroundColor: '#b45309',
    },
    title: {
        fontSize: 20,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#94a3b8',
        marginTop: 2,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    logoutBtn: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: '#1e293b',
        borderRadius: 10,
    },
    logoutBtnText: {
        color: '#ef4444',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    kpiContainer: {
        flexDirection: 'row',
        gap: 16,
    },
    kpiItem: {
        alignItems: 'center',
        backgroundColor: '#1e293b',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    kpiValue: {
        fontSize: 16,
        fontWeight: '950',
        color: '#38bdf8',
    },
    kpiLabel: {
        fontSize: 9,
        fontWeight: '900',
        color: '#94a3b8',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        backgroundColor: '#0f172a',
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#64748b',
        textAlign: 'center',
    },
    emptySub: {
        fontSize: 13,
        color: '#475569',
        textAlign: 'center',
        marginTop: 6,
    },
    queueContainer: {
        paddingHorizontal: 12,
        paddingTop: 16,
        paddingBottom: 30,
    },
    row: {
        justifyContent: 'flex-start',
        gap: 12,
        marginBottom: 12,
    },
    ticketCard: {
        backgroundColor: '#090d16',
        borderWidth: 2,
        borderColor: '#1e293b',
        borderRadius: 20,
        overflow: 'hidden',
        height: 310,
        marginBottom: 12,
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5,
    },
    prepTicketCard: {
        borderColor: '#005CA9',
        shadowColor: '#005CA9',
        shadowOpacity: 0.15,
    },
    warningTicketCard: {
        borderColor: '#d97706',
        shadowColor: '#d97706',
        shadowOpacity: 0.2,
    },
    lateTicketCard: {
        borderColor: '#ef4444',
        shadowColor: '#ef4444',
        shadowOpacity: 0.3,
    },
    recalledTicketCard: {
        borderColor: '#d97706',
        borderStyle: 'dashed',
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1.5,
        borderColor: '#1e293b',
    },
    ticketHeaderDefault: {
        backgroundColor: '#1e293b',
    },
    ticketHeaderPrep: {
        backgroundColor: '#005CA9',
    },
    ticketHeaderLate: {
        backgroundColor: '#7f1d1d',
    },
    ticketId: {
        fontSize: 15,
        fontWeight: '900',
        color: '#fff',
        textTransform: 'uppercase',
    },
    ticketTable: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#38bdf8',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    timerBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: 6,
        paddingVertical: 4,
        borderRadius: 6,
    },
    timerText: {
        fontSize: 12,
        fontWeight: '950',
        color: '#22c55e',
    },
    lateTimerText: {
        color: '#ef4444',
    },
    ticketMetaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderColor: '#1e293b',
        backgroundColor: '#0f172a',
    },
    waiterText: {
        fontSize: 11,
        fontWeight: '900',
        color: '#94a3b8',
        textTransform: 'uppercase',
    },
    timeText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#64748b',
    },
    itemsScroll: {
        flex: 1,
        paddingHorizontal: 12,
        marginVertical: 8,
    },
    itemRow: {
        marginBottom: 8,
        borderBottomWidth: 1,
        borderColor: '#1e293b',
        paddingBottom: 6,
    },
    itemTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#f8fafc',
    },
    itemQty: {
        fontWeight: '950',
        color: '#22c55e',
    },
    itemChefNotes: {
        fontSize: 12,
        color: '#f59e0b',
        fontWeight: '900',
        fontStyle: 'italic',
        marginTop: 2,
    },
    statusBtn: {
        height: 46,
        alignItems: 'center',
        justifyContent: 'center',
        borderTopWidth: 1.5,
        borderColor: '#1e293b',
    },
    statusBtnDisabled: {
        opacity: 0.5,
    },
    statusPrepBtn: {
        backgroundColor: '#005CA9',
    },
    statusReadyBtn: {
        backgroundColor: '#007A53',
    },
    statusBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '950',
        letterSpacing: 0.5,
    },
    // Sidebar
    sidebarTitle: {
        fontSize: 13,
        fontWeight: '950',
        color: '#fff',
        borderBottomWidth: 1.5,
        borderColor: '#1e293b',
        paddingBottom: 10,
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    emptySidebar: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptySidebarText: {
        color: '#475569',
        fontSize: 13,
        fontStyle: 'italic',
    },
    sidebarList: {
        paddingBottom: 10,
    },
    sidebarCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0f172a',
        borderRadius: 14,
        padding: 10,
        marginBottom: 8,
        borderWidth: 1.5,
        borderColor: '#1e293b',
    },
    sidebarCardQty: {
        fontSize: 16,
        fontWeight: '950',
        color: '#22c55e',
        marginRight: 10,
    },
    sidebarCardDetails: {
        flex: 1,
    },
    sidebarCardName: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#f8fafc',
        textTransform: 'uppercase',
    },
    sidebarCardCat: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#64748b',
        marginTop: 2,
    },
    // Recall
    recallSection: {
        borderTopWidth: 2,
        borderColor: '#1e293b',
        paddingTop: 12,
        height: 140,
        marginTop: 10,
    },
    recallTitle: {
        fontSize: 11,
        fontWeight: '900',
        color: '#94a3b8',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    emptyRecallText: {
        color: '#475569',
        fontSize: 11,
        fontStyle: 'italic',
    },
    recallScroll: {
        flex: 1,
    },
    recallRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#0f172a',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#1e293b',
    },
    recallRowLabel: {
        color: '#cbd5e1',
        fontSize: 11,
        fontWeight: 'bold',
    },
    recallBtn: {
        backgroundColor: '#1e293b',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    recallBtnText: {
        color: '#ef4444',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    // Mobile Tabs
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#090d16',
        padding: 10,
        gap: 10,
        borderBottomWidth: 1.5,
        borderColor: '#1e293b',
    },
    tabButton: {
        flex: 1,
        height: 42,
        borderRadius: 10,
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#1e293b',
    },
    tabButtonActive: {
        backgroundColor: '#005CA9',
        borderColor: '#005CA9',
    },
    tabButtonText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#94a3b8',
    },
    tabButtonTextActive: {
        color: '#fff',
        fontWeight: '950',
    },
});
