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
    Platform,
    Image,
    useWindowDimensions
} from 'react-native';
import API from '../../config/api';
import { AuthContext } from '../../contexts/AuthContext';

const getProductEmoji = (name) => {
    const n = (name || '').toLowerCase();
    if (n.includes('tacos')) return '🌮';
    if (n.includes('burger')) return '🍔';
    if (n.includes('panini')) return '🥪';
    if (n.includes('sandwich')) return '🥪';
    if (n.includes('frite')) return '🍟';
    if (n.includes('nugget')) return '🍗';
    if (n.includes('brochette')) return '🍢';
    if (n.includes('kefta')) return '🥩';
    if (n.includes('chwa') || n.includes('grill') || n.includes('saucisse')) return '🔥';
    if (n.includes('salade') || n.includes('césar')) return '🥗';
    if (n.includes('coca') || n.includes('fanta') || n.includes('sprite') || n.includes('jus') || n.includes('eau') || n.includes('thé') || n.includes('café')) return '🥤';
    if (n.includes('flan') || n.includes('cake') || n.includes('glace')) return '🍰';
    return '🍽️';
};

const getCategoryBgColor = (categoryId) => {
    switch (categoryId) {
        case 1: return '#eff6ff'; // Light Blue
        case 2: return '#fff7ed'; // Light Orange
        case 3: return '#f0fdf4'; // Light Green
        case 4: return '#ecfeff'; // Light Cyan
        case 5: return '#faf5ff'; // Light Purple
        default: return '#f8fafc';
    }
};

export default function WaiterMenuScreen() {
    const { width } = useWindowDimensions();
    const numColumns = width < 600 ? 2 : width < 1000 ? 3 : 4;

    const { 
        currentScreen,
        selectedTable, 
        orderType, 
        mobileCart, 
        addToMobileCart, 
        updateCartQuantity,
        setCurrentScreen 
    } = useContext(AuthContext);

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [sauces, setSauces] = useState([]);
    const [selectedCatId, setSelectedCatId] = useState(null);
    const [loading, setLoading] = useState(false);
    
    // Search filter state
    const [searchQuery, setSearchQuery] = useState('');

    // Customizer Modal States
    const [customizerOpen, setCustomizerOpen] = useState(false);
    const [customProduct, setCustomProduct] = useState(null);
    const [selectedSauces, setSelectedSauces] = useState([]);
    const [selectedOption, setSelectedOption] = useState('');
    const [selectedTemp, setSelectedTemp] = useState('');
    const [selectedSugar, setSelectedSugar] = useState('');
    const [selectedExtras, setSelectedExtras] = useState([]);
    const [customNote, setCustomNote] = useState('');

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
            setSauces(sauceRes.data.filter(s => s.is_available));
        } catch (err) {
            console.error("Error loading menu data:", err);
        } finally {
            setLoading(false);
        }
    };

    // Auto-refresh products on screen load/focus to check real-time stock
    useEffect(() => {
        if (currentScreen === 'WAITER_MENU') {
            loadMenuData();
        }
    }, [currentScreen]);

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

    // Helper to get default options note for inline addition
    const getDefaultOptionsNote = (product) => {
        const type = getProductType(product);
        if (type === 'TACOS') return 'Format: Poulet Mariné | Sauces: Algérienne | (Défaut)';
        if (type === 'BURGER') return 'Format: Simple Patty | (Défaut)';
        if (type === 'SANDWICH') return 'Pain: Pain Baguette | (Défaut)';
        if (type === 'DRINK') return 'Frais avec Glaçons | Sucre Normal | (Défaut)';
        return '';
    };

    const handleIncrementProduct = (product) => {
        if (!product.is_available) return;
        
        // Find if this item with default options is already in the cart
        const defaultNotes = getDefaultOptionsNote(product);
        const itemKey = `${product.id}-${defaultNotes}`;
        const existing = mobileCart.find(item => item.key === itemKey);
        
        if (existing) {
            updateCartQuantity(itemKey, 1);
        } else {
            // Adds instantly with explicit default warning note
            addToMobileCart(product, { notes: defaultNotes });
        }
    };

    const handleDecrementProduct = (product) => {
        const defaultNotes = getDefaultOptionsNote(product);
        const itemKey = `${product.id}-${defaultNotes}`;
        const existing = mobileCart.find(item => item.key === itemKey);
        
        if (existing) {
            updateCartQuantity(itemKey, -1);
        }
    };

    const handleOpenCustomizer = (product) => {
        if (!product.is_available) return;
        
        setCustomProduct(product);
        const type = getProductType(product);
        setSelectedSauces([]);
        setSelectedExtras([]);
        setCustomNote('');
        
        if (type === 'TACOS') {
            setSelectedOption('Poulet Mariné');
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
    };

    const toggleSauce = (sauceName) => {
        setSelectedSauces(prev => 
            prev.includes(sauceName) 
                ? prev.filter(s => s !== sauceName)
                : prev.length < 3 ? [...prev, sauceName] : prev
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

        const notesString = parts.join(' | ') || 'Personnalisé';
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

    // Filter by category + search query
    const filteredProducts = products.filter(p => {
        const matchesCategory = selectedCatId ? p.category_id === selectedCatId : true;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const getProductCartCount = (product) => {
        // Return sum of all matching product items in the cart
        return mobileCart
            .filter(item => item.product_id === product.id)
            .reduce((sum, item) => sum + item.quantity, 0);
    };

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

            {/* Search Bar with Tétouan Vibe */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="🔍 Rechercher un produit..."
                    placeholderTextColor="#94a3b8"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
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
            ) : filteredProducts.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Aucun article trouvé</Text>
                </View>
            ) : (
                <FlatList 
                    key={`menu-cols-${numColumns}`}
                    data={filteredProducts}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={numColumns}
                    contentContainerStyle={styles.menuContainer}
                    columnWrapperStyle={styles.gridRow}
                    renderItem={({ item }) => {
                        const countInCart = getProductCartCount(item);
                        const isAvailable = item.is_available !== false;
                        const emoji = getProductEmoji(item.name);
                        
                        return (
                            <TouchableOpacity 
                                style={[styles.productCard, !isAvailable && styles.productCardUnavailable]}
                                onPress={() => isAvailable && handleOpenCustomizer(item)}
                                activeOpacity={isAvailable ? 0.85 : 1}
                            >
                                {/* Image Wrapper */}
                                <View style={styles.imageWrapper}>
                                    {item.image_url ? (
                                        <Image 
                                            source={{ uri: item.image_url }} 
                                            style={styles.productImage} 
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <View style={[styles.imagePlaceholder, { backgroundColor: getCategoryBgColor(item.category_id) }]}>
                                            <Text style={styles.placeholderEmoji}>{emoji}</Text>
                                        </View>
                                    )}
                                    
                                    {!isAvailable && (
                                        <View style={styles.frostOverlay}>
                                            <View style={styles.stockBadge}>
                                                <Text style={styles.stockBadgeText}>Rupture / 86</Text>
                                            </View>
                                        </View>
                                    )}
                                </View>

                                {/* Card Body */}
                                <View style={styles.cardBody}>
                                    <Text style={[styles.productName, !isAvailable && styles.productNameUnavailable]} numberOfLines={1}>
                                        {item.name}
                                    </Text>
                                    <Text style={styles.productDesc} numberOfLines={2}>
                                        {item.description || "Cuisine authentique aux épices traditionnelles."}
                                    </Text>
                                </View>

                                {/* Card Footer */}
                                <View style={styles.cardFooter}>
                                    <Text style={[styles.productPrice, !isAvailable && styles.productPriceUnavailable]}>
                                        {parseFloat(item.price).toFixed(2)} MAD
                                    </Text>
                                    
                                    {isAvailable && (
                                        <View style={styles.qtyControl}>
                                            {countInCart > 0 ? (
                                                <View style={styles.qtyPill}>
                                                    <TouchableOpacity 
                                                        style={styles.qtyPillBtn} 
                                                        onPress={() => handleDecrementProduct(item)}
                                                    >
                                                        <Text style={styles.qtyPillText}>-</Text>
                                                    </TouchableOpacity>
                                                    <Text style={styles.qtyPillValue}>{countInCart}</Text>
                                                    <TouchableOpacity 
                                                        style={[styles.qtyPillBtn, styles.qtyPillBtnPlus]} 
                                                        onPress={() => handleIncrementProduct(item)}
                                                    >
                                                        <Text style={styles.qtyPillTextPlus}>+</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            ) : (
                                                <TouchableOpacity 
                                                    style={styles.addBtn}
                                                    onPress={() => handleIncrementProduct(item)}
                                                >
                                                    <Text style={styles.addBtnText}>+ Ajouter</Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        );
                    }}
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
                                    {/* Product Banner Image */}
                                    <View style={styles.modalImageContainer}>
                                        {customProduct.image_url ? (
                                            <Image 
                                                source={{ uri: customProduct.image_url }} 
                                                style={styles.modalProductImage} 
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <View style={[styles.modalImagePlaceholder, { backgroundColor: getCategoryBgColor(customProduct.category_id) }]}>
                                                <Text style={styles.modalPlaceholderEmoji}>{getProductEmoji(customProduct.name)}</Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* Header */}
                                    <View style={styles.modalHeader}>
                                        <Text style={styles.modalTitle}>{customProduct.name}</Text>
                                        <Text style={styles.modalSub}>Options & personnalisation</Text>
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
                                                {['Simple Patty', 'Double Patty', 'Triple Patty'].map(opt => (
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
                                                    {['Frais avec Glaçons', 'Sans Glaçons', 'Chaud'].map(opt => (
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
    searchContainer: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    searchInput: {
        height: 48,
        backgroundColor: '#fafaf9',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 14,
        paddingHorizontal: 16,
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '600',
    },
    categoriesWrapper: {
        backgroundColor: '#fff',
    },
    categoriesScroll: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 8,
    },
    categoryCard: {
        paddingHorizontal: 16,
        height: 48,
        borderRadius: 12,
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
        fontSize: 12,
        fontWeight: '900',
        color: '#475569',
        textTransform: 'uppercase',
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
        paddingBottom: 100,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#94a3b8',
        fontStyle: 'italic',
    },
    gridRow: {
        flex: 1,
        justifyContent: 'space-around',
    },
    productCard: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 20,
        margin: 6,
        flex: 1,
        overflow: 'hidden',
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        justifyContent: 'space-between',
    },
    productCardUnavailable: {
        backgroundColor: '#f8fafc',
        borderColor: '#cbd5e1',
        opacity: 0.7,
    },
    imageWrapper: {
        width: '100%',
        height: 110,
        position: 'relative',
        backgroundColor: '#f1f5f9',
    },
    productImage: {
        width: '100%',
        height: '100%',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderEmoji: {
        fontSize: 32,
    },
    frostOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stockBadge: {
        backgroundColor: '#ef4444',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 2,
    },
    stockBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardBody: {
        padding: 12,
        flex: 1,
    },
    productName: {
        fontSize: 13,
        fontWeight: '900',
        color: '#1e293b',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    productNameUnavailable: {
        color: '#64748b',
        textDecorationLine: 'line-through',
    },
    productDesc: {
        fontSize: 11,
        color: '#64748b',
        lineHeight: 14,
        fontWeight: '500',
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingBottom: 12,
        paddingTop: 4,
    },
    productPrice: {
        fontSize: 13,
        fontWeight: '950',
        color: '#007A53',
    },
    productPriceUnavailable: {
        color: '#64748b',
    },
    qtyControl: {
        alignItems: 'flex-end',
    },
    qtyPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#005CA9',
        padding: 2,
    },
    qtyPillBtn: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyPillBtnPlus: {
        backgroundColor: '#005CA9',
    },
    qtyPillText: {
        fontSize: 13,
        fontWeight: '900',
        color: '#005CA9',
    },
    qtyPillTextPlus: {
        fontSize: 13,
        fontWeight: '900',
        color: '#fff',
    },
    qtyPillValue: {
        fontSize: 11,
        fontWeight: '950',
        color: '#005CA9',
        paddingHorizontal: 6,
    },
    addBtn: {
        backgroundColor: '#005CA9',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 6,
        shadowColor: '#005CA9',
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 1,
    },
    addBtnText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '900',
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
        fontSize: 13,
        fontWeight: '950',
        letterSpacing: 0.5,
    },
    floatingCartPrice: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '950',
    },
    // Customizer Modal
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
    modalImageContainer: {
        width: '100%',
        height: 150,
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 16,
        backgroundColor: '#f1f5f9',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
    },
    modalProductImage: {
        width: '100%',
        height: '100%',
    },
    modalImagePlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalPlaceholderEmoji: {
        fontSize: 56,
    },
    modalScroll: {
        padding: 24,
    },
    modalHeader: {
        marginBottom: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '900',
        color: '#005CA9',
        textTransform: 'uppercase',
        textAlign: 'center',
    },
    modalSub: {
        fontSize: 11,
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
        fontSize: 13,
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
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 12,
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
        fontSize: 13,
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
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
        borderRadius: 12,
    },
    activeRadio: {
        borderColor: '#005CA9',
        backgroundColor: '#eff6ff',
    },
    radioLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#475569',
    },
    activeRadioText: {
        color: '#005CA9',
    },
    modalTextInput: {
        height: 50,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 14,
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
        height: 50,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    modalCancelText: {
        fontSize: 14,
        fontWeight: '900',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    modalConfirm: {
        flex: 1,
        height: 50,
        backgroundColor: '#005CA9',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalConfirmText: {
        fontSize: 14,
        fontWeight: '900',
        color: '#fff',
        textTransform: 'uppercase',
    },
});
