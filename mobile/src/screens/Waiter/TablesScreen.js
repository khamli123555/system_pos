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
const TableBlueprint = ({ active }) => (
    <View style={[styles.blueprintContainer, active && styles.activeBlueprint]}>
        <View style={[styles.blueprintTable, active ? styles.activeBlueprintTable : styles.freeBlueprintTable]} />
        <View style={[styles.chair, active ? styles.activeChair : styles.freeChair, styles.chairTop]} />
        <View style={[styles.chair, active ? styles.activeChair : styles.freeChair, styles.chairBottom]} />
        <View style={[styles.chair, active ? styles.activeChair : styles.freeChair, styles.chairLeft]} />
        <View style={[styles.chair, active ? styles.activeChair : styles.freeChair, styles.chairRight]} />
    </View>
);

export default function WaiterTablesScreen() {
    const { 
        logout, 
        setSelectedTable, 
        setOrderType, 
        setCurrentScreen,
        occupiedTables,
        setOccupiedTables 
    } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [isPolling, setIsPolling] = useState(false);

    const fetchOccupiedTables = async () => {
        setIsPolling(true);
        try {
            const res = await API.get('/api/orders');
            // Extract table numbers that are active (not PAID or cancelled)
            const activeTables = res.data
                .filter(o => ['SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED'].includes(o.status) && o.table_number)
                .map(o => o.table_number.toString());
            
            setOccupiedTables([...new Set(activeTables)]);
        } catch (e) {
            console.error("Failed to load table occupancies:", e);
        } finally {
            // Flash off the polling LED after 800ms
            setTimeout(() => setIsPolling(false), 800);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchOccupiedTables().finally(() => setLoading(false));

        // TODO: migrer vers websocket ou Server-Sent Events (SSE) pour éviter le polling
        // Real-time polling every 8s
        const interval = setInterval(fetchOccupiedTables, 8000);

        // 30 seconds automatic hard refresh (displays loader)
        const hardRefreshTimer = setInterval(() => {
            setLoading(true);
            fetchOccupiedTables().finally(() => setLoading(false));
        }, 30000);

        return () => {
            clearInterval(interval);
            clearInterval(hardRefreshTimer);
        };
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

    const tables = Array.from({ length: 15 }, (_, i) => i + 1);
    const freeCount = tables.filter(num => !occupiedTables.includes(num.toString())).length;
    const occupiedCount = occupiedTables.length;

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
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
                
                {/* Stats Bar */}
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

            {/* Quick Actions */}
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
                        const isOccupied = occupiedTables.includes(num.toString());
                        return (
                            <TouchableOpacity
                                style={[
                                    styles.tableCard,
                                    isOccupied ? styles.occupiedCard : styles.freeCard
                                ]}
                                onPress={() => handleSelectTable(num)}
                                activeOpacity={0.7}
                            >
                                <TableBlueprint active={isOccupied} />
                                <Text style={[styles.tableNum, isOccupied ? styles.occupiedText : styles.freeText]}>
                                    Table {num}
                                </Text>
                                <Text style={[styles.tableStatus, isOccupied ? styles.occupiedStatusText : styles.freeStatusText]}>
                                    {isOccupied ? 'Occupée' : 'Libre'}
                                </Text>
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
        backgroundColor: '#fafaf9',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'android' ? 36 : 16,
        paddingBottom: 16,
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
        fontSize: 20,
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
    quickActions: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        gap: 12,
    },
    takeawayButton: {
        flex: 1.2,
        height: 54,
        backgroundColor: '#005CA9',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#005CA9',
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 3,
    },
    takeawayButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    trackingButton: {
        flex: 0.8,
        height: 54,
        backgroundColor: '#d97706',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#d97706',
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 3,
    },
    trackingButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    gridContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 30,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    tableCard: {
        width: '31%',
        height: 120,
        borderRadius: 24,
        borderWidth: 2.5,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
    },
    freeCard: {
        backgroundColor: '#f0fdf4',
        borderColor: '#22c55e',
    },
    occupiedCard: {
        backgroundColor: '#fef2f2',
        borderColor: '#ef4444',
    },
    tableNum: {
        fontSize: 16,
        fontWeight: '900',
        marginTop: 6,
    },
    freeText: {
        color: '#16a34a',
    },
    occupiedText: {
        color: '#dc2626',
    },
    tableStatus: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginTop: 2,
    },
    freeStatusText: {
        color: '#22c55e',
    },
    occupiedStatusText: {
        color: '#ef4444',
    },
    // Blueprint Styles
    blueprintContainer: {
        width: 32,
        height: 32,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    blueprintTable: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1.5,
        backgroundColor: '#fff',
    },
    freeBlueprintTable: {
        borderColor: '#22c55e',
    },
    activeBlueprintTable: {
        borderColor: '#ef4444',
    },
    chair: {
        width: 5,
        height: 5,
        borderRadius: 2.5,
        borderWidth: 1,
        backgroundColor: '#fff',
        position: 'absolute',
    },
    freeChair: {
        borderColor: '#22c55e',
    },
    activeChair: {
        borderColor: '#ef4444',
    },
    chairTop: {
        top: 0,
        left: 13.5,
    },
    chairBottom: {
        bottom: 0,
        left: 13.5,
    },
    chairLeft: {
        left: 0,
        top: 13.5,
    },
    chairRight: {
        right: 0,
        top: 13.5,
    },
    activeBlueprint: {
        transform: [{ scale: 1.05 }],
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
        backgroundColor: '#22c55e', // Bright green active
    },
    pollingLedInactive: {
        backgroundColor: '#cbd5e1', // Grey inactive/dimmed
    },
});
