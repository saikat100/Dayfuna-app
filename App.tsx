/**
 * Dayfuna: app root. Providers, navigation container, theme and the global
 * offline banner. Screens live under src/screens, shared UI under src/components/ui.
 *
 * @format
 */

import './global.css';
import React from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { ConfirmProvider, OfflineBanner, ToastProvider } from './src/components/ui';
import { AppModeProvider } from './src/context/AppModeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { BadgeProvider } from './src/context/BadgeContext';
import { linking } from './src/navigation/linking';
import { RootNavigator } from './src/navigation/RootNavigator';
import { buildNavigationTheme } from './src/navigation/theme';
import { SplashScreen } from './src/screens/SplashScreen';
import { initAppearance } from './src/lib/appearance';
import { useTheme } from './src/theme';

// The LogBox.ignoreLogs() call for RN's early deprecation warnings lives in
// index.js, not here: it has to run before 'react-native-gesture-handler' is
// required, and Babel hoists all `import`s above any code in this file.

function Root() {
  const { isLoading } = useAuth();
  const theme = useTheme();

  // Restore the light/dark/system choice from Settings.
  React.useEffect(() => {
    initAppearance();
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <OfflineBanner />
      <NavigationContainer theme={buildNavigationTheme(theme)} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </View>
  );
}

function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <AppModeProvider>
            <BadgeProvider>
              <ToastProvider>
                <ConfirmProvider>
                  <Root />
                </ConfirmProvider>
              </ToastProvider>
            </BadgeProvider>
          </AppModeProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
