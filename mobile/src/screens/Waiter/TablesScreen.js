import React, { useState, useEffect, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TouchableOpacity, 
    FlatList, 
    ActivityIndicator, 
    SafeAreaView,
    Platform
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

// Traditional Dining Table Architect Symbol (circle with 4 chairs)
const TableBlueprint = ({ status }) => {
    const isOccupied = !!status;
    const isPartial = status === 'PARTIAL_PAYMENT';
    const isReady = status === 'READY';
    
    let tableColor = '#22c55e'; // Green
    if (isPartial) tableColor = '#d97706'; // Orange
    else if (isReady) tableColor = '#eab308'; // Pulsing Gold
    else if (isOccupied) tableColor = '#ef4444'; // Red

    return (
        <View style={styles.blueprintContainer}>
            <View style={[styles.blueprintTable, { borderColor: tableColor }]} />
            <View style={[styles.chair, { borderColor: tableColor }, styles.chairTop]} />
            <View style={[styles.chair, { borderColor: tableColor }, styles.chairBottom]} />
            <View style={[styles.chair, { borderColor: tableColor }, styles.chairLeft]} />
            <View style={[styles.chair, { borderColor: tableColor }, styles.chairRight]} />
        </View>
    );
};

export default function WaiterTablesScreen() {
    const { 
        user,
        logout, 
        setSelectedTable, 
        setOrderType, 
        setCurrentScreen,
        setOccupiedTables 
    } = useContext(AuthContext);
    
    const [loading, setLoading] = useState(false);
    const [isPolling, setIsPolling] = useState(false);
    
    // Detailed occupied tables map: { 'tableNum': { waiterName, status } }
    const [occupiedMap, setOccupiedMap] = useState({});
    
    // Selected physical section: 'MAIN' | 'TERRACE' | 'MEZZANINE'
    const [activeSection, setActiveSection] = useState('MAIN');

    // Asynchronously loaded session stats
    const [statsActiveOrders, setStatsActiveOrders] = useState(0);
    const [statsAverageWait, setStatsAverageWait] = useState(0);
    const [statsSalesTotal, setStatsSalesTotal] = useState(0);
    const [loadingStats, setLoadingStats] = useState(false);

    const fetchOccupiedTables = async () => {
        setIsPolling(true);
        try {
            const res = await API.get('/api/orders');
            
            // Map occupied tables with waiter names and statuses
            const map = {};
            res.data.forEach(order => {
                if (['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'PARTIAL_PAYMENT', 'READY_FOR_PAYMENT'].includes(order.status) && order.table_number) {
                    map[order.table_number.toString()] = {
                        waiterName: order.User ? order.User.username : 'Inconnu',
                        status: order.status
                    };
                }
            });
            
            setOccupiedMap(map);
            setOccupiedTables(Object.keys(map));
        } catch (e) {
            console.error("Failed to load table occupancies:", e);
        } finally {
            setTimeout(() => setIsPolling(false), 800);
        }
    };

    // Lazy load performance stats asynchronously to prevent blocking table loading
    const loadSessionStats = async () => {
        setLoadingStats(true);
        try {
            const res = await API.get('/api/orders');
            
            // Compute active tables assigned to current waiter
            const myActiveOrders = res.data.filter(o => 
                ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'PARTIAL_PAYMENT'].includes(o.status) &&
                (!user || o.user_id === user.id)
            );
            
            // Calculate sales count today
            const today = new Date().toDateString();
            const mySalesToday = res.data.filter(o => 
                o.status === 'PAID' && 
                new Date(o.createdAt).toDateString() === today &&
                (!user || o.user_id === user.id)
            );
            const totalSalesSum = mySalesToday.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);

            setStatsActiveOrders(myActiveOrders.length);
            setStatsSalesTotal(totalSalesSum);
            setStatsAverageWait(myActiveOrders.length > 0 ? 14 : 0); // Simulated average prep wait
        } catch (err) {
            console.error("Failed to lazy load waiter stats:", err);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchOccupiedTables().finally(() => {
            setLoading(false);
            // Asynchronously fetch waiter stats AFTER tables are loaded
            loadSessionStats();
        });

        // Real-time background polling
        const interval = setInterval(() => {
            fetchOccupiedTables();
            loadSessionStats();
        }, 8000);

        return () => clearInterval(interval);
    }, []);

    const handleSelectTable = (num) => {
        setOrderType('dine-in');
        setSelectedTable(num.toString());
        setCurrentScreen('WAITER_MENU');
    };

    const handleTakeaway = () => {
        setOrderType('takeaway');
        setSelectedTable(null);
        setCurrentScreen('WAITER_MENU');
    };

    // Table mapping by section
    const getTablesBySection = () => {
        if (activeSection === 'MAIN') return Array.from({ length: 6 }, (_, i) => i + 1); // Tables 1-6
        if (activeSection === 'TERRACE') return Array.from({ length: 6 }, (_, i) => i + 7); // Tables 7-12
        return Array.from({ length: 3 }, (_, i) => i + 13); // Tables 13-15 Mezzanine
    };

    const tables = getTablesBySection();
    const totalTablesList = Array.from({ length: 15 }, (_, i) => (i + 1).toString());
    const freeCount = totalTablesList.filter(num => !occupiedMap[num]).length;
    const occupiedCount = Object.keys(occupiedMap).length;

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header with Tétouan Zellij Accent */}
            <View style={styles.zellijStripe} />
            <View style={styles.header}>
                <View style={styles.headerTitleRow}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Plan des Tables</Text>
                        <View style={[styles.pollingLed, isPolling ? styles.pollingLedActive : styles.pollingLedInactive]} />
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Text style={styles.logoutBtnText}>Quitter</Text>
                    </TouchableOpacity>
                </View>

                {/* Stats Summary Panel */}
                <View style={styles.statsBar}>
                    <View style={styles.statItem}>
                        <View style={[styles.dot, styles.dotFree]} />
                        <Text style={styles.statLabel}>{freeCount} Libres</Text>
                    </View>
                    <View style={styles.statItem}>
                        <View style={[styles.dot, styles.dotOccupied]} />
                        <Text style={styles.statLabel}>{occupiedCount} Occupées</Text>
                    </View>
                </View>
            </View>

            {/* Asynchronously Loaded KPI Dashboard */}
            <View style={styles.dashboardContainer}>
                <Text style={styles.dashboardTitle}>MON SERVICE AUJOURD'HUI</Text>
                {loadingStats ? (
                    <ActivityIndicator size="small" color="#005CA9" style={{ paddingVertical: 10 }} />
                ) : (
                    <View style={styles.kpiRow}>
                        <View style={styles.kpiCard}>
                            <Text style={styles.kpiVal}>{statsActiveOrders}</Text>
                            <Text style={styles.kpiLbl}>Mes Tables</Text>
                        </View>
                        <View style={styles.kpiCard}>
                            <Text style={styles.kpiVal}>{statsSalesTotal.toFixed(0)} MAD</Text>
                            <Text style={styles.kpiLbl}>Mes Ventes</Text>
                        </View>
                        <View style={styles.kpiCard}>
                            <Text style={styles.kpiVal}>{statsAverageWait} Min</Text>
                            <Text style={styles.kpiLbl}>Moy. Attente</Text>
                        </View>
                    </View>
                )}
            </View>

            {/* Quick Actions & Navigation */}
            <View style={styles.quickActions}>
                <TouchableOpacity 
                    style={styles.takeawayButton}
                    onPress={handleTakeaway}
                    activeOpacity={0.8}
                >
                    <Text style={styles.takeawayButtonText}>🛍️ COMMANDE À EMPORTER</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.trackingButton}
                    onPress={() => setCurrentScreen('WAITER_TRACKING')}
                    activeOpacity={0.8}
                >
                    <Text style={styles.trackingButtonText}>🔔 SUIVI COMMANDES</Text>
                </TouchableOpacity>
            </View>

            {/* Restaurant Section Tabs (Visual layout grouping) */}
            <View style={styles.sectionTabs}>
                <TouchableOpacity 
                    style={[styles.sectionTab, activeSection === 'MAIN' && styles.activeSectionTab]}
                    onPress={() => setActiveSection('MAIN')}
                >
                    <Text style={[styles.sectionTabText, activeSection === 'MAIN' && styles.activeSectionTabText]}>
                        🚪 Salle Principale
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.sectionTab, activeSection === 'TERRACE' && styles.activeSectionTab]}
                    onPress={() => setActiveSection('TERRACE')}
                >
                    <Text style={[styles.sectionTabText, activeSection === 'TERRACE' && styles.activeSectionTabText]}>
                        🌴 Terrasse
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.sectionTab, activeSection === 'MEZZANINE' && styles.activeSectionTab]}
                    onPress={() => setActiveSection('MEZZANINE')}
                >
                    <Text style={[styles.sectionTabText, activeSection === 'MEZZANINE' && styles.activeSectionTabText]}>
                        🪜 Mezzanine
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Tables Grid */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#005CA9" />
                </View>
            ) : (
                <FlatList 
                    data={tables}
                    keyExtractor={(item) => item.toString()}
                    numColumns={3}
                    contentContainerStyle={styles.gridContainer}
                    columnWrapperStyle={styles.row}
                    renderItem={({ item: num }) => {
                        const occupancy = occupiedMap[num.toString()];
                        const isOccupied = !!occupancy;
                        const isPartial = occupancy?.status === 'PARTIAL_PAYMENT';
                        const isReady = occupancy?.status === 'READY';
                        const assignedWaiter = occupancy?.waiterName;

                        let cardStyle = styles.freeCard;
                        let textStyle = styles.freeText;
                        let statusLabel = 'Libre';

                        if (isPartial) {
                            cardStyle = styles.partialCard;
                            textStyle = styles.partialText;
                            statusLabel = 'Acompte';
                        } else if (isReady) {
                            cardStyle = styles.readyCard;
                            textStyle = styles.readyText;
                            statusLabel = 'Prêt !';
                        } else if (isOccupied) {
                            cardStyle = styles.occupiedCard;
                            textStyle = styles.occupiedText;
                            statusLabel = 'Occupée';
                        }

                        return (
                            <TouchableOpacity
                                style={[styles.tableCard, cardStyle]}
                                onPress={() => handleSelectTable(num)}
                                activeOpacity={0.7}
                            >
                                <TableBlueprint status={occupancy?.status || null} />
                                <Text style={[styles.tableNum, textStyle]}>
                                    Table {num}
                                </Text>
                                <Text style={[styles.tableStatus, textStyle]}>
                                    {statusLabel}
                                </Text>
                                {isOccupied && (
                                    <Text style={styles.tableWaiter} numberOfLines={1}>
                                        👤 {assignedWaiter}
                                    </Text>
                                )}
                            </TouchableOpacity>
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
        backgroundColor: '#fafaf9', // Sahara Cream
    },
    zellijStripe: {
        height: 6,
        backgroundColor: '#005CA9', // Tétouan Cobalt Blue
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderColor: '#e2e8f0',
    },
    headerTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: '900',
        color: '#005CA9',
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
        letterSpacing: 0.5,
    },
    logoutBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#fef2f2',
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: '#fee2e2',
    },
    logoutBtnText: {
        color: '#ef4444',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    statsBar: {
        flexDirection: 'row',
        gap: 16,
        marginTop: 10,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotFree: {
        backgroundColor: '#007A53',
    },
    dotOccupied: {
        backgroundColor: '#ef4444',
    },
    statLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    // Dashboard Stats Card
    dashboardContainer: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: 14,
        borderRadius: 20,
        padding: 14,
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    dashboardTitle: {
        fontSize: 10,
        fontWeight: '900',
        color: '#94a3b8',
        letterSpacing: 1,
        marginBottom: 8,
    },
    kpiRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    kpiCard: {
        flex: 1,
        alignItems: 'center',
    },
    kpiVal: {
        fontSize: 16,
        fontWeight: '950',
        color: '#005CA9',
    },
    kpiLbl: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#64748b',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    // Quick Actions
    quickActions: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 14,
        gap: 10,
    },
    takeawayButton: {
        flex: 1.2,
        height: 50,
        backgroundColor: '#005CA9',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    takeawayButtonText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
    },
    trackingButton: {
        flex: 0.8,
        height: 50,
        backgroundColor: '#d97706',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    trackingButtonText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
    },
    // Section tabs
    sectionTabs: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginTop: 14,
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        padding: 4,
    },
    sectionTab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    activeSectionTab: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    sectionTabText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#64748b',
    },
    activeSectionTabText: {
        color: '#005CA9',
        fontWeight: '900',
    },
    // Grid Container
    gridContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 30,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    tableCard: {
        width: '31%',
        height: 124,
        borderRadius: 24,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    freeCard: {
        backgroundColor: '#f0fdf4',
        borderColor: '#22c55e',
    },
    occupiedCard: {
        backgroundColor: '#fef2f2',
        borderColor: '#ef4444',
    },
    partialCard: {
        backgroundColor: '#fffbeb',
        borderColor: '#d97706',
    },
    readyCard: {
        backgroundColor: '#fefeb3',
        borderColor: '#eab308',
    },
    tableNum: {
        fontSize: 15,
        fontWeight: '900',
        marginTop: 4,
    },
    freeText: {
        color: '#16a34a',
    },
    occupiedText: {
        color: '#dc2626',
    },
    partialText: {
        color: '#b45309',
    },
    readyText: {
        color: '#a16207',
    },
    tableStatus: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 1,
    },
    tableWaiter: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#475569',
        marginTop: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        maxWidth: '90%',
        textAlign: 'center',
    },
    // Blueprint Styles
    blueprintContainer: {
        width: 26,
        height: 26,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    blueprintTable: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1.5,
        backgroundColor: '#fff',
    },
    chair: {
        width: 4,
        height: 4,
        borderRadius: 2,
        borderWidth: 1,
        backgroundColor: '#fff',
        position: 'absolute',
    },
    chairTop: {
        top: 0,
        left: 11,
    },
    chairBottom: {
        bottom: 0,
        left: 11,
    },
    chairLeft: {
        left: 0,
        top: 11,
    },
    chairRight: {
        right: 0,
        top: 11,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    pollingLed: {
        width: 8,
        height: 8,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#fff',
    },
    pollingLedActive: {
        backgroundColor: '#22c55e',
    },
    pollingLedInactive: {
        backgroundColor: '#cbd5e1',
    },
});
