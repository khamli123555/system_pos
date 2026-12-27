import React, { useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { AuthProvider, AuthContext } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import WaiterTablesScreen from './src/screens/Waiter/TablesScreen';
import WaiterMenuScreen from './src/screens/Waiter/MenuScreen';
import WaiterCartScreen from './src/screens/Waiter/CartScreen';
import WaiterTrackingScreen from './src/screens/Waiter/TrackingScreen';
import KitchenKdsScreen from './src/screens/Kitchen/KitchenKdsScreen';

const MainAppContent = () => {
  const { currentScreen } = useContext(AuthContext);

  switch (currentScreen) {
    case 'LOGIN':
      return <LoginScreen />;
    case 'WAITER_TABLES':
      return <WaiterTablesScreen />;
    case 'WAITER_MENU':
      return <WaiterMenuScreen />;
    case 'WAITER_CART':
      return <WaiterCartScreen />;
    case 'WAITER_TRACKING':
      return <WaiterTrackingScreen />;
    case 'KITCHEN_KDS':
      return <KitchenKdsScreen />;
    default:
      return <LoginScreen />;
  }
};

export default function App() {
  return (
    <AuthProvider>
      <View style={styles.container}>
        <MainAppContent />
        <StatusBar style="auto" />
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafaf9',
  },
});
