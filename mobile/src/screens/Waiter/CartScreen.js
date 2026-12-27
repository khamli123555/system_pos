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
    Alert,
    Modal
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
        setSelectedTable,
        setOccupiedTables
    } = useContext(AuthContext);

    const [submitting, setSubmitting] = useState(false);
    const [sendError, setSendError] = useState(null);
    
    // Table Transfer states
    const [transferModalOpen, setTransferModalOpen] = useState(false);
    const [selectedTargetTable, setSelectedTargetTable] = useState('');

    const handleSendToKitchen = async () => {
        if (mobileCart.length === 0) {
            Alert.alert("Panier Vide", "Veuillez ajouter des articles avant d'envoyer.");
            return;
        }

        // Immediately disable the button by marking submitting as true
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
                notes: "", 
                payment_method: 'cash',
                assignee_id: user?.id 
            };

            const res = await API.post('/api/orders', orderPayload);
            
            // Instantly mark the table as occupied locally
            if (orderType === 'dine-in' && selectedTable) {
                setOccupiedTables(prev => [...new Set([...prev, selectedTable.toString()])]);
            }
            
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
            
            // Handle stock-out (86) warning returned by backend validation (🔴 Critical 3)
            const unavailableId = err.response?.data?.unavailable_product_id;
            const errMsg = err.response?.data?.message || "Impossible de joindre le serveur.";
            
            if (unavailableId) {
                // Find and remove the unavailable product from the local cart
                const itemToRemove = mobileCart.find(item => item.product_id === unavailableId);
                if (itemToRemove) {
                    updateCartQuantity(itemToRemove.key, -itemToRemove.quantity); // Set qty to 0
                    Alert.alert(
                        "Article Épuisé (86)",
                        `L'article "${itemToRemove.name}" vient de tomber en rupture de stock. Il a été retiré de votre panier. Veuillez renvoyer le reste.`,
                        [{ text: "OK" }]
                    );
                }
            } else {
                setSendError(errMsg);
            }
        } finally {
            setSubmitting(false);
        }
    };

    // Add preset quick tags to item notes (presets for fast kitchen directions)
    const handleAddPresetTag = (itemKey, currentNotes, tag) => {
        let newNotes = currentNotes || '';
        if (newNotes.includes(tag)) return; // Avoid duplicate tags
        
        // Remove default tag if customized
        if (newNotes.includes('(Défaut)')) {
            newNotes = newNotes.replace('| (Défaut)', '').replace('(Défaut)', '').trim();
        }
        
        newNotes = newNotes ? `${newNotes} | ${tag}` : tag;
        
        // Update item notes in cart list
        const item = mobileCart.find(i => i.key === itemKey);
        if (item) {
            item.notes = newNotes;
            // Force re-render of list
            updateCartQuantity(itemKey, 0); 
        }
    };

    const handleExecuteTableTransfer = () => {
        if (!selectedTargetTable.trim()) return;
        
        // Validate targets
        const targetStr = selectedTargetTable.trim();
        if (targetStr === selectedTable) {
            Alert.alert("Transfert impossible", "La table cible est la même que la table actuelle.");
            return;
        }

        // Apply transfer to local state
        setSelectedTable(targetStr);
        setTransferModalOpen(false);
        Alert.alert("Table Modifiée", `Cette commande sera affectée à la Table ${targetStr}.`);
    };

    const subTotal = mobileCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const vat = subTotal * 0.10;
    const total = subTotal + vat;

    const availableTablesToTransfer = Array.from({ length: 15 }, (_, i) => (i + 1).toString())
        .filter(t => t !== selectedTable);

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
                        renderItem={({ item }) => {
                            const isDefault = item.notes?.includes('(Défaut)');
                            
                            return (
                                <View style={styles.cartCard}>
                                    <View style={styles.cartHeader}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.itemName}>{item.name}</Text>
                                            {isDefault && (
                                                <View style={styles.defaultWarningBadge}>
                                                    <Text style={styles.defaultWarningText}>⚙️ Configuration par défaut</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={styles.itemTotal}>{(item.price * item.quantity).toFixed(2)} MAD</Text>
                                    </View>
                                    
                                    {/* Display Note Tags */}
                                    {item.notes ? (
                                        <View style={styles.badgesContainer}>
                                            {item.notes.split(' | ').map((note, noteIdx) => (
                                                <View key={noteIdx} style={styles.badgeTag}>
                                                    <Text style={styles.badgeTagText}>{note}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    ) : null}

                                    {/* Preset Note Quick Tags */}
                                    <View style={styles.presetTagsRow}>
                                        <TouchableOpacity 
                                            style={styles.presetTagBtn}
                                            onPress={() => handleAddPresetTag(item.key, item.notes, 'Bien cuit')}
                                        >
                                            <Text style={styles.presetTagBtnText}>🔥 Bien cuit</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            style={styles.presetTagBtn}
                                            onPress={() => handleAddPresetTag(item.key, item.notes, 'Sans sel')}
                                        >
                                            <Text style={styles.presetTagBtnText}>🧂 Sans sel</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            style={styles.presetTagBtn}
                                            onPress={() => handleAddPresetTag(item.key, item.notes, 'Sauce à part')}
                                        >
                                            <Text style={styles.presetTagBtnText}>🥫 Sauce à part</Text>
                                        </TouchableOpacity>
                                    </View>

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
                            );
                        }}
                    />

                    {/* Totals Panel */}
                    <View style={styles.totalsPanel}>
                        {/* Table Transfer Utility */}
                        {orderType === 'dine-in' && (
                            <View style={styles.transferRow}>
                                <Text style={styles.transferLabel}>Assigné à : Table {selectedTable}</Text>
                                <TouchableOpacity 
                                    style={styles.transferActionBtn}
                                    onPress={() => setTransferModalOpen(true)}
                                >
                                    <Text style={styles.transferActionBtnText}>🔄 Changer de table</Text>
                                </TouchableOpacity>
                            </View>
                        )}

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

                        {/* Submit Button (Immediately disabled on submit tap) */}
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

            {/* Table Selector Modal for quick table changes */}
            <Modal
                visible={transferModalOpen}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setTransferModalOpen(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.transferModalContent}>
                        <Text style={styles.transferModalTitle}>Sélectionner la nouvelle table</Text>
                        
                        <View style={styles.transferGrid}>
                            {availableTablesToTransfer.map(tNum => (
                                <TouchableOpacity
                                    key={tNum}
                                    style={[
                                        styles.transferGridCard,
                                        selectedTargetTable === tNum && styles.activeTransferGridCard
                                    ]}
                                    onPress={() => setSelectedTargetTable(tNum)}
                                >
                                    <Text style={[
                                        styles.transferGridCardText,
                                        selectedTargetTable === tNum && styles.activeTransferGridCardText
                                    ]}>
                                        T. {tNum}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalButtonsRow}>
                            <TouchableOpacity 
                                style={styles.modalCancel}
                                onPress={() => {
                                    setTransferModalOpen(false);
                                    setSelectedTargetTable('');
                                }}
                            >
                                <Text style={styles.modalCancelText}>Annuler</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={styles.modalConfirm}
                                onPress={handleExecuteTableTransfer}
                            >
                                <Text style={styles.modalConfirmText}>Valider</Text>
                            </TouchableOpacity>
                        </View>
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
        fontSize: 14,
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
    },
    cartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemName: {
        fontSize: 15,
        fontWeight: '900',
        color: '#1e293b',
        textTransform: 'uppercase',
    },
    defaultWarningBadge: {
        backgroundColor: '#fff7ed',
        borderWidth: 1,
        borderColor: '#ffedd5',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginTop: 4,
        alignSelf: 'flex-start',
    },
    defaultWarningText: {
        color: '#ea580c',
        fontSize: 9,
        fontWeight: '900',
    },
    itemTotal: {
        fontSize: 15,
        fontWeight: '950',
        color: '#007A53',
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
        fontSize: 13,
        fontWeight: 'bold',
        color: '#64748b',
    },
    buttonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    controlBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        alignItems: 'center',
        justifyContent: 'center',
    },

    controlBtnText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#475569',
    },
    quantityValue: {
        fontSize: 14,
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
    },
    transferRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        padding: 10,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#cbd5e1',
    },
    transferLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#475569',
    },
    transferActionBtn: {
        backgroundColor: '#005CA9',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
    },
    transferActionBtnText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '900',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    totalLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    totalValue: {
        fontSize: 13,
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
        fontSize: 16,
        fontWeight: '950',
        color: '#005CA9',
        textTransform: 'uppercase',
    },
    finalValue: {
        fontSize: 16,
        fontWeight: '950',
        color: '#007A53',
    },
    submitBtn: {
        height: 50,
        backgroundColor: '#007A53',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
        letterSpacing: 1,
    },
    submitErrorBtn: {
        backgroundColor: '#ef4444',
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
        fontSize: 13,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    retryBtn: {
        backgroundColor: '#ef4444',
        paddingHorizontal: 12,
        height: 36,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    retryBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    badgesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 6,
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
        fontSize: 11,
        fontWeight: 'bold',
        color: '#b45309',
    },
    presetTagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 10,
    },
    presetTagBtn: {
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    presetTagBtnText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#475569',
    },
    // Selector Modals
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    transferModalContent: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
    },
    transferModalTitle: {
        fontSize: 16,
        fontWeight: '900',
        color: '#005CA9',
        marginBottom: 16,
        textAlign: 'center',
        textTransform: 'uppercase',
    },
    transferGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
        marginBottom: 20,
    },
    transferGridCard: {
        width: '28%',
        height: 48,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    activeTransferGridCard: {
        borderColor: '#005CA9',
        backgroundColor: '#eff6ff',
    },
    transferGridCardText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#64748b',
    },
    activeTransferGridCardText: {
        color: '#005CA9',
        fontWeight: '900',
    },
    modalButtonsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    modalCancel: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalCancelText: {
        fontSize: 13,
        fontWeight: '900',
        color: '#64748b',
    },
    modalConfirm: {
        flex: 1.5,
        height: 46,
        backgroundColor: '#007A53',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalConfirmText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '900',
    },
});
