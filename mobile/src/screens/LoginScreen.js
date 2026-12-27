import React, { useState, useContext } from 'react';
import { 
    StyleSheet, 
    Text, 
    View, 
    TextInput, 
    TouchableOpacity, 
    ActivityIndicator, 
    KeyboardAvoidingView, 
    Platform, 
    ScrollView 
} from 'react-native';
import { AuthContext } from '../contexts/AuthContext';

export default function LoginScreen() {
    const { login, serverIp } = useContext(AuthContext);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [customIp, setCustomIp] = useState(serverIp || '');
    const [showSettings, setShowSettings] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            setErrorMsg('Veuillez entrer votre nom d\'utilisateur et mot de passe.');
            return;
        }

        setErrorMsg('');
        setLoading(true);
        const res = await login(username, password, customIp);
        setLoading(false);

        if (!res.success) {
            setErrorMsg(res.message || 'Échec de la connexion. Vérifiez le serveur et vos accès.');
        }
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
                
                {/* Moroccan Arch Header Decor */}
                <View style={styles.header}>
                    <View style={styles.archWrapper}>
                        <View style={styles.zellijStripe} />
                        <View style={styles.archInner}>
                            <Text style={styles.brandTitle}>RESTO</Text>
                            <Text style={styles.brandSubtitle}>TÉTOUAN</Text>
                        </View>
                    </View>
                </View>

                {/* Main Login Form Panel */}
                <View style={styles.formContainer}>
                    <Text style={styles.welcomeText}>Connexion Mobile</Text>
                    <Text style={styles.subtitleText}>Serveurs & Cuisine KDS</Text>

                    {errorMsg ? (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        </View>
                    ) : null}

                    {/* Inputs */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nom d'utilisateur</Text>
                        <TextInput 
                            style={styles.input}
                            placeholder="Ex: Youssef"
                            placeholderTextColor="#94a3b8"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Mot de passe</Text>
                        <TextInput 
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#94a3b8"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity 
                        style={styles.loginButton}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginButtonText}>SE CONNECTER</Text>
                        )}
                    </TouchableOpacity>

                    {/* Settings Trigger */}
                    <TouchableOpacity 
                        style={styles.settingsTrigger}
                        onPress={() => setShowSettings(!showSettings)}
                    >
                        <Text style={styles.settingsTriggerText}>
                            {showSettings ? "Masquer la configuration" : "⚙️ Configurer l'adresse IP"}
                        </Text>
                    </TouchableOpacity>

                    {/* Server IP Input Panel */}
                    {showSettings && (
                        <View style={styles.settingsPanel}>
                            <Text style={styles.settingsLabel}>Adresse IP du Serveur Local (Dev)</Text>
                            <TextInput 
                                style={styles.settingsInput}
                                placeholder="Ex: 192.168.1.15"
                                placeholderTextColor="#94a3b8"
                                value={customIp}
                                onChangeText={setCustomIp}
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                            <Text style={styles.settingsHelp}>
                                Laissez vide pour utiliser l'API de production en ligne.
                            </Text>
                        </View>
                    )}
                </View>

                {/* Footer Decor */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>SYSTÈME POS • RESTO MOBILE v1.0</Text>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fafaf9', // Cream base color
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        backgroundColor: '#fafaf9',
        height: 200,
        justifyContent: 'flex-start',
    },
    archWrapper: {
        width: '100%',
        height: 180,
        backgroundColor: '#f1f5f9',
        borderBottomLeftRadius: 100,
        borderBottomRightRadius: 100,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderTopWidth: 0,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    zellijStripe: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 10,
        backgroundColor: '#005CA9', // Moroccan Cobalt Blue
    },
    archInner: {
        alignItems: 'center',
    },
    brandTitle: {
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
        fontSize: 28,
        fontWeight: '900',
        letterSpacing: 6,
        color: '#005CA9',
    },
    brandSubtitle: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 4,
        color: '#007A53', // Moroccan Emerald Green
        marginTop: 4,
    },
    formContainer: {
        paddingHorizontal: 30,
        flex: 1,
        justifyContent: 'center',
        paddingVertical: 20,
    },
    welcomeText: {
        fontSize: 22,
        fontWeight: '900',
        color: '#1e293b',
        textAlign: 'center',
    },
    subtitleText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#64748b',
        textAlign: 'center',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginTop: 4,
        marginBottom: 24,
    },
    errorContainer: {
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fca5a5',
        padding: 12,
        borderRadius: 16,
        marginBottom: 20,
    },
    errorText: {
        color: '#b91c1c',
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#475569',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: 6,
        paddingLeft: 4,
    },
    input: {
        height: 52,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderRadius: 16,
        paddingHorizontal: 16,
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '600',
    },
    loginButton: {
        height: 54,
        backgroundColor: '#005CA9',
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#005CA9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 6,
        marginTop: 10,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '900',
        letterSpacing: 2,
    },
    settingsTrigger: {
        alignItems: 'center',
        paddingVertical: 14,
        marginTop: 10,
    },
    settingsTriggerText: {
        fontSize: 12,
        color: '#005CA9',
        fontWeight: '700',
    },
    settingsPanel: {
        backgroundColor: '#f8fafc',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 20,
        padding: 16,
        marginTop: 6,
    },
    settingsLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#475569',
        marginBottom: 6,
    },
    settingsInput: {
        height: 46,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 12,
        fontSize: 13,
        color: '#1e293b',
        fontWeight: '600',
    },
    settingsHelp: {
        fontSize: 9,
        fontWeight: 'semibold',
        color: '#64748b',
        marginTop: 6,
        fontStyle: 'italic',
    },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#94a3b8',
        letterSpacing: 1,
    },
});
