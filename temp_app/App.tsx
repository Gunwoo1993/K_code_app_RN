import React from 'react';
import { View } from 'react-native';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { AppProvider } from './src/context/AppContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { SideMenu } from './src/components/SideMenu';
import { LoginPopup } from './src/components/LoginPopup';

enableScreens();

function Root() {
  return (
    <>
      <AppNavigator />
      <SideMenu />
      <LoginPopup />
    </>
  );
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppProvider>
        <View style={{ flex: 1 }}>
          <NavigationContainer>
            <Root />
          </NavigationContainer>
        </View>
      </AppProvider>
    </SafeAreaProvider>
  );
}

export default App;
