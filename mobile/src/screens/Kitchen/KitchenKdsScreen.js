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
    Dimensions,
    ScrollView
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

export default function KitchenKdsScreen() {
    const { logout } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [prevOrderCount, setPrevOrderCount] = useState(0);
    const [newOrderHighlight, setNewOrderHighlight] = useState(false);

    const fetchKitchenOrders = async () => {
        try {
            const res = await API.get('/api/orders');
            // Filter: SENT_TO_KITCHEN or PREPARING
            const active = res.data.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING'].includes(o.status)
            );
            
            // Check for new orders to trigger visual alert chime
            if (active.length > prevOrderCount && prevOrderCount > 0) {
                setNewOrderHighlight(true);
                // Automatically turn off highlight after 4s
                setTimeout(() => setNewOrderHighlight(false), 4000);
            }
            
            setPrevOrderCount(active.length);
            setOrders(active);
        } catch (e) {
            console.error("KDS failed to load orders:", e);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchKitchenOrders().finally(() => setLoading(false));

        // TODO: migrer vers websocket ou Server-Sent Events (SSE) pour éviter le polling
        // KDS polling is faster (every 5 seconds) to ensure rapid service
        const interval = setInterval(fetchKitchenOrders, 5000);
        return () => clearInterval(interval);
    }, [prevOrderCount]);

    const handleUpdateStatus = async (orderId, currentStatus) => {
        const nextStatus = currentStatus === 'SENT_TO_KITCHEN' ? 'PREPARING' : 'READY';
        try {
            await API.put(`/api/orders/${orderId}/status`, { status: nextStatus });
            fetchKitchenOrders(); // Refresh immediately
        } catch (err) {
            console.error("KDS status transition failed:", err);
            Alert.alert("Erreur", "Impossible de mettre à jour le statut du ticket.");
        }
    };

    const getElapsedTime = (createdAt) => {
        const diffMs = new Date() - new Date(createdAt);
        return Math.floor(diffMs / 60000);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={[styles.header, newOrderHighlight && styles.alertHeader]}>
                <View>
                    <Text style={styles.title}>Console Cuisine (KDS)</Text>
                    <Text style={styles.subtitle}>
                        {newOrderHighlight ? "⚠️ NOUVELLE COMMANDE REÇUE !" : `File d'attente : ${orders.length} tickets`}
                    </Text>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                    <Text style={styles.logoutBtnText}>Quitter</Text>
                </TouchableOpacity>
            </View>

            {/* KDS Active Queue */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#005CA9" />
                </View>
            ) : orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>👨‍🍳 Aucun ticket en cuisine !</Text>
                    <Text style={styles.emptySub}>Les nouvelles commandes s'afficheront ici.</Text>
                </View>
            ) : (
                <FlatList 
                    data={orders}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={Dimensions.get('window').width > 600 ? 3 : 2}
                    key={Dimensions.get('window').width > 600 ? 'cols-3' : 'cols-2'} // Dynamic grid column re-render
                    contentContainerStyle={styles.queueContainer}
                    columnWrapperStyle={styles.row}
                    renderItem={({ item: order }) => {
                        const elapsed = getElapsedTime(order.createdAt);
                        const isLate = elapsed >= 15;
                        const isPrep = order.status === 'PREPARING';

                        return (
                            <View style={[
                                styles.ticketCard,
                                isLate && styles.lateTicketCard,
                                isPrep && styles.prepTicketCard
                            ]}>
                                {/* Ticket header info */}
                                <View style={styles.ticketHeader}>
                                    <View>
                                        <Text style={styles.ticketId}>Ticket #{order.id}</Text>
                                        <Text style={styles.ticketTable}>
                                            {order.table_number ? `🍽️ Table ${order.table_number}` : '🛍️ À Emporter'}
                                        </Text>
                                    </View>
                                    <Text style={[styles.timerText, isLate && styles.lateTimerText]}>
                                        {elapsed}m
                                    </Text>
                                </View>

                                {/* Waiter info */}
                                <Text style={styles.waiterText}>Serveur: {order.User?.username || "N/A"}</Text>

                                {/* Items list checklist */}
                                <View style={styles.ticketItemsList}>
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
                                </View>

                                {/* KDS status button triggers */}
                                <TouchableOpacity 
                                    style={[
                                        styles.statusBtn,
                                        isPrep ? styles.statusReadyBtn : styles.statusPrepBtn
                                    ]}
                                    onPress={() => handleUpdateStatus(order.id, order.status)}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.statusBtnText}>
                                        {isPrep ? "✔ MARQUER PRÊT" : "🔥 COMMENCER"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        );
                    }}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#1e293b', // Sleek dark slate KDS Kiosk background
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'android' ? 36 : 16,
        paddingBottom: 16,
        backgroundColor: '#0f172a',
        borderBottomWidth: 2,
        borderColor: '#334155',
    },
    alertHeader: {
        backgroundColor: '#d97706',
    },
    title: {
        fontSize: 22,
        fontWeight: '900',
        color: '#fff',
    },
    subtitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#94a3b8',
        marginTop: 2,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    logoutBtn: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#334155',
        borderRadius: 12,
    },
    logoutBtnText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: '900',
        color: '#94a3b8',
        textAlign: 'center',
    },
    emptySub: {
        fontSize: 14,
        fontWeight: 'semibold',
        color: '#64748b',
        textAlign: 'center',
        marginTop: 6,
    },
    queueContainer: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 30,
    },
    row: {
        justifyContent: 'flex-start',
        gap: 16,
        marginBottom: 16,
    },
    ticketCard: {
        width: '48%', // Splits evenly for two columns
        minHeight: 250,
        backgroundColor: '#0f172a',
        borderWidth: 2.5,
        borderColor: '#334155',
        borderRadius: 24,
        padding: 16,
        justifyContent: 'space-between',
    },
    prepTicketCard: {
        borderColor: '#005CA9', // Cobalt border during active preparation
    },
    lateTicketCard: {
        borderColor: '#ef4444', // Red warning border if order exceeds 15 minutes!
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1.5,
        borderColor: '#1e293b',
        paddingBottom: 8,
    },
    ticketId: {
        fontSize: 18,
        fontWeight: '900',
        color: '#fff',
        textTransform: 'uppercase',
    },
    ticketTable: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#38bdf8', // Brighter cobalt blue for high contrast on dark slate
        textTransform: 'uppercase',
        marginTop: 2,
    },
    timerText: {
        fontSize: 16,
        fontWeight: '950',
        color: '#22c55e', // Vibrant green
    },
    lateTimerText: {
        color: '#ef4444',
    },
    waiterText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase',
        marginTop: 6,
        marginBottom: 8,
    },
    ticketItemsList: {
        marginVertical: 12,
    },
    itemRow: {
        marginBottom: 8,
        borderBottomWidth: 1,
        borderColor: '#1e293b',
        paddingBottom: 6,
    },
    itemTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#f8fafc',
    },
    itemQty: {
        fontWeight: '950',
        color: '#22c55e', // High contrast vibrant green
    },
    itemChefNotes: {
        fontSize: 15,
        color: '#f59e0b', // High contrast vibrant amber
        fontWeight: '900',
        fontStyle: 'italic',
        marginTop: 4,
    },
    statusBtn: {
        height: 54,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusPrepBtn: {
        backgroundColor: '#005CA9',
    },
    statusReadyBtn: {
        backgroundColor: '#007A53',
    },
    statusBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '950',
        letterSpacing: 1,
    },
});
