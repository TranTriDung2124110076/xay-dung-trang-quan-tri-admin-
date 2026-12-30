import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getLocalDb } from '../src/database/sqlite';
import { startOfflineSyncEngine, stopOfflineSyncEngine } from '../src/services/syncEngine';
import { useAppStore } from '../src/store/useAppStore';
import { injectPremiumWebStyles } from '../src/styles/webEffects';
import { DarkPaperTheme, LightPaperTheme } from '../src/theme';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const systemColorScheme = useColorScheme();
  const { themeMode, hydrateApp, isHydrated, token, authNotice } = useAppStore();

  useEffect(() => {
    injectPremiumWebStyles();
    getLocalDb().catch(() => {});
    hydrateApp().then(() => {
      startOfflineSyncEngine();
    });

    return () => {
      stopOfflineSyncEngine();
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    const firstSegment = segments[0] as string | undefined;
    const inAuthGroup = firstSegment === '(auth)';
    const isWelcomePage = !firstSegment || firstSegment === 'index';

    if (!token && !inAuthGroup && (!isWelcomePage || Boolean(authNotice))) {
      router.replace('/(auth)/login');
    }
  }, [isHydrated, token, authNotice, segments]);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  const activeTheme = isDark ? DarkPaperTheme : LightPaperTheme;

  return (
    <SafeAreaProvider>
      <PaperProvider theme={activeTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }} />
      </PaperProvider>
    </SafeAreaProvider>
  );
}