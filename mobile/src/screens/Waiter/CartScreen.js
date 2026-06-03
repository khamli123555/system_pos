import React, { useState, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TouchableOpacity, 
    FlatList, 
    ActivityIndicator, 
    SafeAreaView,
    Platform,
    Alert
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

export default function WaiterCartScreen() {
    const { 
        user,
        selectedTable, 
        orderType, 
        mobileCart, 
        updateCartQuantity, 
        clearMobileCart,
        setCurrentScreen,
        setOccupiedTables
    } = useContext(AuthContext);

    const [submitting, setSubmitting] = useState(false);
    const [sendError, setSendError] = useState(null);

    const handleSendToKitchen = async () => {
        if (mobileCart.length === 0) {
            Alert.alert("Panier Vide", "Veuillez ajouter des articles avant d'envoyer.");
            return;
        }

        setSubmitting(true);
        setSendError(null);
        try {
            const orderPayload = {
                items: mobileCart.map(item => ({
                    product_id: item.product_id,
                    price: item.price,
                    quantity: item.quantity,
                    notes: item.notes
                })),
                table_number: orderType === 'takeaway' ? '' : selectedTable,
                order_type: orderType,
                status: 'SENT_TO_KITCHEN',
                notes: "", // general notes
                payment_method: 'cash',
                assignee_id: user?.id // Assign to the logged-in waiter
            };

            await API.post('/api/orders', orderPayload);
            
            // Instantly mark the table as occupied in the shared state
            if (orderType === 'dine-in' && selectedTable) {
                setOccupiedTables(prev => [...new Set([...prev, selectedTable.toString()])]);
            }
            
            // Success alert
            Alert.alert(
                "Commande Envoyée !", 
                `La commande pour ${orderType === 'takeaway' ? 'A Emporter' : `Table ${selectedTable}`} a été transmise en cuisine. 🍳`,
                [{ 
                    text: "OK", 
                    onPress: () => {
                        clearMobileCart();
                        setCurrentScreen('WAITER_TRACKING');
                    } 
                }]
            );
        } catch (err) {
            console.error("Failed to send order:", err);
            const msg = err.response?.data?.message || "Impossible de joindre le serveur. Veuillez réessayer.";
            setSendError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const subTotal = mobileCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const vat = subTotal * 0.10;
    const total = subTotal + vat;

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.navHeader}>
                <TouchableOpacity 
                    style={styles.backBtn}
                    onPress={() => setCurrentScreen('WAITER_MENU')}
                >
                    <Text style={styles.backBtnText}>◀ Menu</Text>
                </TouchableOpacity>
                <Text style={styles.headerInfo}>Panier Actuel</Text>
            </View>

            {/* Cart Items List */}
            {mobileCart.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Votre panier est vide</Text>
                    <TouchableOpacity 
                        style={styles.menuBtn}
                        onPress={() => setCurrentScreen('WAITER_MENU')}
                    >
                        <Text style={styles.menuBtnText}>Retourner au Menu</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList 
                        data={mobileCart}
                        keyExtractor={(item) => item.key}
                        contentContainerStyle={styles.cartList}
                        renderItem={({ item }) => (
                            <View style={styles.cartCard}>
                                <View style={styles.cartHeader}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemTotal}>{(item.price * item.quantity).toFixed(2)} MAD</Text>
                                </View>
                                
                                {item.notes ? (
                                    <View style={styles.badgesContainer}>
                                        {item.notes.split(' | ').map((note, noteIdx) => (
                                            <View key={noteIdx} style={styles.badgeTag}>
                                                <Text style={styles.badgeTagText}>{note}</Text>
                                            </View>
                                        ))}
                                    </View>
                                ) : null}

                                <View style={styles.quantityControls}>
                                    <Text style={styles.itemPrice}>{item.price.toFixed(2)} MAD / u</Text>
                                    
                                    <View style={styles.buttonsRow}>
                                        <TouchableOpacity 
                                            style={styles.controlBtn}
                                            onPress={() => updateCartQuantity(item.key, -1)}
                                        >
                                            <Text style={styles.controlBtnText}>-</Text>
                                        </TouchableOpacity>
                                        
                                        <Text style={styles.quantityValue}>{item.quantity}</Text>
                                        
                                        <TouchableOpacity 
                                            style={styles.controlBtn}
                                            onPress={() => updateCartQuantity(item.key, 1)}
                                        >
                                            <Text style={styles.controlBtnText}>+</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        )}
                    />

                    {/* Totals Panel */}
                    <View style={styles.totalsPanel}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Sous-Total</Text>
                            <Text style={styles.totalValue}>{subTotal.toFixed(2)} MAD</Text>
                        </View>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>TVA (10%)</Text>
                            <Text style={styles.totalValue}>{vat.toFixed(2)} MAD</Text>
                        </View>
                        <View style={[styles.totalRow, styles.finalRow]}>
                            <Text style={styles.finalLabel}>Total</Text>
                            <Text style={styles.finalValue}>{total.toFixed(2)} MAD</Text>
                        </View>

                        {sendError && (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorBannerText}>⚠️ {sendError}</Text>
                                <TouchableOpacity 
                                    style={styles.retryBtn} 
                                    onPress={handleSendToKitchen}
                                    disabled={submitting}
                                >
                                    <Text style={styles.retryBtnText}>Réessayer</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Submit Button */}
                        <TouchableOpacity 
                            style={[
                                styles.submitBtn,
                                sendError && styles.submitErrorBtn,
                                submitting && styles.submitDisabledBtn
                            ]}
                            onPress={handleSendToKitchen}
                            activeOpacity={0.8}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitBtnText}>
                                    {sendError ? "🛎️ RÉESSAYER L'ENVOI" : "🛎️ ENVOYER EN CUISINE"}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fafaf9',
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
    menuBtn: {
        height: 54,
        paddingHorizontal: 24,
        backgroundColor: '#005CA9',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    cartList: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
    },
    cartCard: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 24,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.01,
        shadowRadius: 5,
        elevation: 1,
    },
    cartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemName: {
        fontSize: 16,
        fontWeight: '900',
        color: '#1e293b',
        textTransform: 'uppercase',
        flex: 1,
        paddingRight: 10,
    },
    itemTotal: {
        fontSize: 16,
        fontWeight: '950',
        color: '#007A53',
    },
    itemNotes: {
        fontSize: 12,
        color: '#d97706',
        fontWeight: 'bold',
        fontStyle: 'italic',
        marginTop: 6,
        backgroundColor: '#fffbeb',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    quantityControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        borderTopWidth: 1,
        borderColor: '#f1f5f9',
        paddingTop: 8,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#64748b',
    },
    buttonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    controlBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    controlBtnText: {
        fontSize: 22,
        fontWeight: '900',
        color: '#475569',
        lineHeight: 24,
    },
    quantityValue: {
        fontSize: 16,
        fontWeight: '900',
        color: '#0f172a',
    },
    totalsPanel: {
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderColor: '#e2e8f0',
        padding: 24,
        borderTopLeftRadius: 36,
        borderTopRightRadius: 36,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 6,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    totalLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    totalValue: {
        fontSize: 14,
        fontWeight: '900',
        color: '#334155',
    },
    finalRow: {
        borderTopWidth: 1.5,
        borderColor: '#e2e8f0',
        paddingTop: 10,
        marginBottom: 16,
    },
    finalLabel: {
        fontSize: 18,
        fontWeight: '950',
        color: '#005CA9',
        textTransform: 'uppercase',
    },
    finalValue: {
        fontSize: 18,
        fontWeight: '950',
        color: '#007A53',
    },
    submitBtn: {
        height: 54,
        backgroundColor: '#007A53',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#007A53',
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '950',
        letterSpacing: 1.5,
    },
    submitErrorBtn: {
        backgroundColor: '#ef4444',
        shadowColor: '#ef4444',
    },
    submitDisabledBtn: {
        opacity: 0.6,
    },
    errorBanner: {
        backgroundColor: '#fef2f2',
        borderWidth: 1.5,
        borderColor: '#fca5a5',
        borderRadius: 16,
        padding: 12,
        marginBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    errorBannerText: {
        color: '#b91c1c',
        fontSize: 14,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    retryBtn: {
        backgroundColor: '#ef4444',
        paddingHorizontal: 16,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    retryBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    badgesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 8,
    },
    badgeTag: {
        backgroundColor: '#fffbeb',
        borderWidth: 1,
        borderColor: '#fde68a',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    badgeTagText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#b45309',
    },
});
