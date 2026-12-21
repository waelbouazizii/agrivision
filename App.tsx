import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/manrope';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import './src/i18n';
import { ScannerScreen } from './src/screens/ScannerScreen';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: 320, fade: true });

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError != null) {
      SplashScreen.hide();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && fontError == null) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <ScannerScreen />
    </SafeAreaProvider>
  );
}
