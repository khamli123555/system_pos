import React, { useState, useEffect, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TouchableOpacity, 
    FlatList, 
    ScrollView,
    ActivityIndicator, 
    SafeAreaView,
    Modal,
    TextInput,
    Platform
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

export default function WaiterMenuScreen() {
    const { 
        selectedTable, 
        orderType, 
        mobileCart, 
        addToMobileCart, 
        setCurrentScreen 
    } = useContext(AuthContext);

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [sauces, setSauces] = useState([]);
    const [selectedCatId, setSelectedCatId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Customizer Modal States
    const [customizerOpen, setCustomizerOpen] = useState(false);
    const [customProduct, setCustomProduct] = useState(null);
    const [selectedSauces, setSelectedSauces] = useState([]);
    const [selectedOption, setSelectedOption] = useState('');
    const [selectedTemp, setSelectedTemp] = useState('');
    const [selectedSugar, setSelectedSugar] = useState('');
    const [selectedExtras, setSelectedExtras] = useState([]);
    const [customNote, setCustomNote] = useState('');

    useEffect(() => {
        const loadMenuData = async () => {
            setLoading(true);
            try {
                const [catRes, prodRes, sauceRes] = await Promise.all([
                    API.get('/api/menu/categories'),
                    API.get('/api/menu/products'),
                    API.get('/api/menu/sauces')
                ]);
                
                setCategories(catRes.data);
                setProducts(prodRes.data);
                
                // Only keep active stock sauces
                setSauces(sauceRes.data.filter(s => s.is_available));
            } catch (err) {
                console.error("Error loading menu data:", err);
            } finally {
                setLoading(false);
            }
        };
        loadMenuData();
    }, []);

    const isCustomizable = (product) => {
        if (!product) return false;
        const nameLower = product.name.toLowerCase();
        const categoryName = categories.find(c => c.id === product.category_id)?.name || '';
        const catLower = categoryName.toLowerCase();
        
        return nameLower.includes('tacos') || 
               nameLower.includes('burger') || 
               nameLower.includes('panini') || 
               nameLower.includes('sandwich') ||
               catLower.includes('drink') || 
               catLower.includes('boisson');
    };

    const getProductType = (product) => {
        if (!product) return '';
        const nameLower = product.name.toLowerCase();
        const categoryName = categories.find(c => c.id === product.category_id)?.name || '';
        const catLower = categoryName.toLowerCase();

        if (nameLower.includes('tacos')) return 'TACOS';
        if (nameLower.includes('burger')) return 'BURGER';
        if (nameLower.includes('panini') || nameLower.includes('sandwich') || nameLower.includes('wrap')) return 'SANDWICH';
        if (catLower.includes('drink') || catLower.includes('boisson')) return 'DRINK';
        return 'STANDARD';
    };

    const handleProductPress = (product) => {
        if (isCustomizable(product)) {
            setCustomProduct(product);
            // Pre-populate defaults
            const type = getProductType(product);
            setSelectedSauces([]);
            setSelectedExtras([]);
            setCustomNote('');
            
            if (type === 'TACOS') {
                setSelectedOption(product.name.toLowerCase().includes('viande') ? 'Kefta Épicée' : 'Poulet Mariné');
            } else if (type === 'BURGER') {
                setSelectedOption('Simple Patty');
            } else if (type === 'SANDWICH') {
                setSelectedOption('Pain Baguette');
            } else if (type === 'DRINK') {
                setSelectedOption('Normal');
                setSelectedTemp('Frais avec Glaçons');
                setSelectedSugar('Sucre Normal');
            }
            
            setCustomizerOpen(true);
        } else {
            // Add immediately
            addToMobileCart(product, { notes: '' });
        }
    };

    const toggleSauce = (sauceName) => {
        setSelectedSauces(prev => 
            prev.includes(sauceName) 
                ? prev.filter(s => s !== sauceName)
                : prev.length < 3 ? [...prev, sauceName] : prev // Limit to 3 sauces
        );
    };

    const toggleExtra = (extraName) => {
        setSelectedExtras(prev => 
            prev.includes(extraName) 
                ? prev.filter(e => e !== extraName)
                : [...prev, extraName]
        );
    };

    const handleConfirmCustomization = () => {
        if (!customProduct) return;
        const type = getProductType(customProduct);
        const parts = [];

        // Build note string
        if (type !== 'DRINK' && selectedSauces.length > 0) {
            parts.push(`Sauces: ${selectedSauces.join(', ')}`);
        }
        if (selectedOption) {
            if (type === 'TACOS' || type === 'BURGER') parts.push(`Format: ${selectedOption}`);
            if (type === 'SANDWICH') parts.push(`Pain: ${selectedOption}`);
        }
        if (type === 'DRINK') {
            if (selectedTemp) parts.push(selectedTemp);
            if (selectedSugar) parts.push(selectedSugar);
        }
        if (selectedExtras.length > 0) {
            parts.push(`Extras: ${selectedExtras.join(', ')}`);
        }
        if (customNote.trim()) {
            parts.push(`Note: ${customNote.trim()}`);
        }

        const notesString = parts.join(' | ');
        addToMobileCart(customProduct, { notes: notesString });
        
        setCustomizerOpen(false);
        setCustomProduct(null);
    };

    const handleCancelCustomization = () => {
        setSelectedSauces([]);
        setSelectedExtras([]);
        setSelectedOption('');
        setSelectedTemp('');
        setSelectedSugar('');
        setCustomNote('');
        setCustomProduct(null);
        setCustomizerOpen(false);
    };

    const filteredProducts = selectedCatId
        ? products.filter(p => p.category_id === selectedCatId)
        : products;

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Top Navigation */}
            <View style={styles.navHeader}>
                <TouchableOpacity 
                    style={styles.backBtn}
                    onPress={() => setCurrentScreen('WAITER_TABLES')}
                >
                    <Text style={styles.backBtnText}>◀ Plan Tables</Text>
                </TouchableOpacity>
                <Text style={styles.headerInfo}>
                    {orderType === 'takeaway' ? '🛍️ A Emporter' : `🍽️ Table ${selectedTable}`}
                </Text>
            </View>

            {/* Categories ScrollBar */}
            <View style={styles.categoriesWrapper}>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoriesScroll}
                >
                    <TouchableOpacity
                        style={[
                            styles.categoryCard,
                            selectedCatId === null && styles.activeCategoryCard
                        ]}
                        onPress={() => setSelectedCatId(null)}
                    >
                        <Text style={[
                            styles.categoryText,
                            selectedCatId === null && styles.activeCategoryText
                        ]}>💫 Tout</Text>
                    </TouchableOpacity>
                    {categories.map(cat => (
                        <TouchableOpacity
                            key={cat.id}
                            style={[
                                styles.categoryCard,
                                selectedCatId === cat.id && styles.activeCategoryCard
                            ]}
                            onPress={() => setSelectedCatId(cat.id)}
                        >
                            <Text style={[
                                styles.categoryText,
                                selectedCatId === cat.id && styles.activeCategoryText
                            ]}>
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                <View style={styles.zellijBorder} />
            </View>

            {/* Products List */}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#007A53" />
                </View>
            ) : (
                <FlatList 
                    data={filteredProducts}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.menuContainer}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.productRow}
                            onPress={() => handleProductPress(item)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.productInfo}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productDesc} numberOfLines={2}>
                                    {item.description || "Spécialités préparées aux épices locales."}
                                </Text>
                            </View>
                            <View style={styles.productPriceRow}>
                                <Text style={styles.productPrice}>{parseFloat(item.price).toFixed(2)} MAD</Text>
                                <View style={styles.addIconCircle}>
                                    <Text style={styles.addIconText}>+</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            )}

            {/* Floating Checkout Cart Bar */}
            {mobileCart.length > 0 && (
                <TouchableOpacity 
                    style={styles.floatingCart}
                    onPress={() => setCurrentScreen('WAITER_CART')}
                    activeOpacity={0.9}
                >
                    <Text style={styles.floatingCartText}>
                        🛒 VOIR LA COMMANDE ({mobileCart.reduce((sum, i) => sum + i.quantity, 0)})
                    </Text>
                    <Text style={styles.floatingCartPrice}>
                        {mobileCart.reduce((sum, i) => sum + (i.price * i.quantity), 0).toFixed(2)} MAD
                    </Text>
                </TouchableOpacity>
            )}

            {/* Slide-Up Customizer Modal */}
            <Modal
                visible={customizerOpen}
                animationType="slide"
                transparent={true}
                onRequestClose={handleCancelCustomization}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {customProduct && (() => {
                            const type = getProductType(customProduct);
                            return (
                                <ScrollView contentContainerStyle={styles.modalScroll} bounces={false}>
                                    {/* Header */}
                                    <View style={styles.modalHeader}>
                                        <Text style={styles.modalTitle}>{customProduct.name}</Text>
                                        <Text style={styles.modalSub}>Personnaliser les options</Text>
                                    </View>

                                    {/* Options Panels */}
                                    {type !== 'DRINK' && sauces.length > 0 && (
                                        <View style={styles.optionSection}>
                                            <Text style={styles.sectionTitle}>Sauces dispo (Max 3)</Text>
                                            <View style={styles.checkboxGrid}>
                                                {sauces.map(s => {
                                                    const isChecked = selectedSauces.includes(s.name);
                                                    const isLimitReached = selectedSauces.length >= 3;
                                                    const isDisabled = isLimitReached && !isChecked;
                                                    return (
                                                        <TouchableOpacity
                                                            key={s.id}
                                                            style={[
                                                                styles.checkboxCard,
                                                                isChecked && styles.activeCheckbox,
                                                                isDisabled && styles.disabledCheckbox
                                                            ]}
                                                            onPress={() => toggleSauce(s.name)}
                                                            disabled={isDisabled}
                                                        >
                                                            <Text style={[
                                                                styles.checkboxLabel,
                                                                isChecked && styles.activeCheckboxText,
                                                                isDisabled && styles.disabledCheckboxText
                                                            ]}>
                                                                {isChecked ? "✔ " : ""}{s.name}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </View>
                                        </View>
                                    )}

                                    {type === 'TACOS' && (
                                        <View style={styles.optionSection}>
                                            <Text style={styles.sectionTitle}>Type de Viande/Poulet</Text>
                                            <View style={styles.radioRow}>
                                                {['Poulet Mariné', 'Poulet Crispy', 'Viande Hachée', 'Kefta Tradition', 'Mixte'].map(opt => (
                                                    <TouchableOpacity
                                                        key={opt}
                                                        style={[styles.radioCard, selectedOption === opt && styles.activeRadio]}
                                                        onPress={() => setSelectedOption(opt)}
                                                    >
                                                        <Text style={[styles.radioLabel, selectedOption === opt && styles.activeRadioText]}>{opt}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </View>
                                    )}

                                    {type === 'BURGER' && (
                                        <View style={styles.optionSection}>
                                            <Text style={styles.sectionTitle}>Format de Viande</Text>
                                            <View style={styles.radioRow}>
                                                {['Simple Patty', 'Double Patty (+10 MAD)', 'Triple Patty (+20 MAD)'].map(opt => (
                                                    <TouchableOpacity
                                                        key={opt}
                                                        style={[styles.radioCard, selectedOption === opt && styles.activeRadio]}
                                                        onPress={() => setSelectedOption(opt)}
                                                    >
                                                        <Text style={[styles.radioLabel, selectedOption === opt && styles.activeRadioText]}>{opt}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </View>
                                    )}

                                    {type === 'SANDWICH' && (
                                        <View style={styles.optionSection}>
                                            <Text style={styles.sectionTitle}>Choix de Pain</Text>
                                            <View style={styles.radioRow}>
                                                {['Pain Baguette', 'Pain Panini', 'Tortilla Wrap'].map(opt => (
                                                    <TouchableOpacity
                                                        key={opt}
                                                        style={[styles.radioCard, selectedOption === opt && styles.activeRadio]}
                                                        onPress={() => setSelectedOption(opt)}
                                                    >
                                                        <Text style={[styles.radioLabel, selectedOption === opt && styles.activeRadioText]}>{opt}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        </View>
                                    )}

                                    {type === 'DRINK' && (
                                        <>
                                            <View style={styles.optionSection}>
                                                <Text style={styles.sectionTitle}>Température & Glaçons</Text>
                                                <View style={styles.radioRow}>
                                                    {['Frais avec Glaçons', 'Sans Glaçons', 'Chaud (Thé/Café)'].map(opt => (
                                                        <TouchableOpacity
                                                            key={opt}
                                                            style={[styles.radioCard, selectedTemp === opt && styles.activeRadio]}
                                                            onPress={() => setSelectedTemp(opt)}
                                                        >
                                                            <Text style={[styles.radioLabel, selectedTemp === opt && styles.activeRadioText]}>{opt}</Text>
                                                        </TouchableOpacity>
                                                    ))}
                                                </View>
                                            </View>

                                            <View style={styles.optionSection}>
                                                <Text style={styles.sectionTitle}>Dosage de Sucre</Text>
                                                <View style={styles.radioRow}>
                                                    {['Sans Sucre', 'Peu Sucré', 'Sucre Normal', 'Très Sucré'].map(opt => (
                                                        <TouchableOpacity
                                                            key={opt}
                                                            style={[styles.radioCard, selectedSugar === opt && styles.activeRadio]}
                                                            onPress={() => setSelectedSugar(opt)}
                                                        >
                                                            <Text style={[styles.radioLabel, selectedSugar === opt && styles.activeRadioText]}>{opt}</Text>
                                                        </TouchableOpacity>
                                                    ))}
                                                </View>
                                            </View>
                                        </>
                                    )}

                                    {/* General Extras */}
                                    <View style={styles.optionSection}>
                                        <Text style={styles.sectionTitle}>Suppléments (+ Extras)</Text>
                                        <View style={styles.checkboxGrid}>
                                            {(type === 'TACOS' ? ['Double Viande', 'Fromage Fondu', 'Frites Dedans', 'Sauce Fromagère'] :
                                              type === 'BURGER' ? ['Cheddar Tranche', 'Oeuf au plat', 'Bacon Dinde', 'Sans Oignons'] :
                                              type === 'DRINK' ? ['Rondelle Citron', 'Feuilles Menthe', 'Gingembre Frais'] :
                                              ['Fromage Fondu', 'Frites Dedans', 'Sans Salade'])
                                            .map(eName => {
                                                const isChecked = selectedExtras.includes(eName);
                                                return (
                                                    <TouchableOpacity
                                                        key={eName}
                                                        style={[styles.checkboxCard, isChecked && styles.activeCheckbox]}
                                                        onPress={() => toggleExtra(eName)}
                                                    >
                                                        <Text style={[styles.checkboxLabel, isChecked && styles.activeCheckboxText]}>
                                                            {isChecked ? "✔ " : ""}{eName}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </View>
                                    </View>

                                    {/* Text Notes */}
                                    <View style={styles.optionSection}>
                                        <Text style={styles.sectionTitle}>Remarques cuisine</Text>
                                        <TextInput 
                                            style={styles.modalTextInput}
                                            placeholder="Ex: Bien cuit, sans sel..."
                                            placeholderTextColor="#94a3b8"
                                            value={customNote}
                                            onChangeText={setCustomNote}
                                        />
                                    </View>

                                    {/* Action Buttons */}
                                    <View style={styles.modalButtonsRow}>
                                        <TouchableOpacity 
                                            style={styles.modalCancel}
                                            onPress={handleCancelCustomization}
                                        >
                                            <Text style={styles.modalCancelText}>Annuler</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity 
                                            style={styles.modalConfirm}
                                            onPress={handleConfirmCustomization}
                                        >
                                            <Text style={styles.modalConfirmText}>Ajouter</Text>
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
    categoriesWrapper: {
        backgroundColor: '#fff',
    },
    categoriesScroll: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 10,
    },
    categoryCard: {
        paddingHorizontal: 20,
        height: 54,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeCategoryCard: {
        backgroundColor: '#007A53',
        borderColor: '#007A53',
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '900',
        color: '#475569',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    activeCategoryText: {
        color: '#fff',
    },
    zellijBorder: {
        height: 4,
        backgroundColor: '#005CA9',
    },
    menuContainer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 100, // Cushion for floating Cart
    },
    productRow: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 24,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 5,
        elevation: 1,
    },
    productInfo: {
        flex: 1,
        paddingRight: 12,
    },
    productName: {
        fontSize: 16,
        fontWeight: '900',
        color: '#1e293b',
        textTransform: 'uppercase',
    },
    productDesc: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
        marginTop: 3,
        lineHeight: 16,
    },
    productPriceRow: {
        alignItems: 'flex-end',
        gap: 8,
    },
    productPrice: {
        fontSize: 16,
        fontWeight: '950',
        color: '#007A53',
    },
    addIconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#005CA9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addIconText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '900',
        lineHeight: 20,
    },
    floatingCart: {
        position: 'absolute',
        bottom: 24,
        left: 20,
        right: 20,
        height: 56,
        backgroundColor: '#d97706',
        borderRadius: 28,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        shadowColor: '#d97706',
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 6,
    },
    floatingCartText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '950',
        letterSpacing: 0.5,
    },
    floatingCartPrice: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '950',
    },
    // Customizer Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fafaf9',
        borderTopLeftRadius: 36,
        borderTopRightRadius: 36,
        maxHeight: '85%',
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    },
    modalScroll: {
        padding: 24,
    },
    modalHeader: {
        marginBottom: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: '#005CA9',
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    modalSub: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginTop: 2,
    },
    optionSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '900',
        color: '#475569',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    checkboxGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    checkboxCard: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 14,
    },
    activeCheckbox: {
        borderColor: '#007A53',
        backgroundColor: '#f0fdf4',
    },
    disabledCheckbox: {
        backgroundColor: '#f1f5f9',
        borderColor: '#cbd5e1',
        opacity: 0.4,
    },
    disabledCheckboxText: {
        color: '#94a3b8',
    },
    checkboxLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#475569',
    },
    activeCheckboxText: {
        color: '#007A53',
    },
    radioRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    radioCard: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 14,
    },
    activeRadio: {
        borderColor: '#005CA9',
        backgroundColor: '#eff6ff',
    },
    radioLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#475569',
    },
    activeRadioText: {
        color: '#005CA9',
    },
    modalTextInput: {
        height: 54,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#1e293b',
        fontWeight: '600',
    },
    modalButtonsRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    modalCancel: {
        flex: 1,
        height: 54,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    modalCancelText: {
        fontSize: 16,
        fontWeight: '900',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    modalConfirm: {
        flex: 1,
        height: 54,
        backgroundColor: '#005CA9',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalConfirmText: {
        fontSize: 16,
        fontWeight: '900',
        color: '#fff',
        textTransform: 'uppercase',
    },
});
