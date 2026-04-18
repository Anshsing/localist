import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import AuthProvider from '@/components/providers/auth-provider';
import { useColorScheme } from '@/hooks/useColorScheme';
import store from '@/redux/store';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Text, View } from 'react-native';
import { Provider } from 'react-redux';

export default function RootLayout() {
  const queryClient = new QueryClient();
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading fonts...</Text>
      </View>
    )
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="auth" options={{ headerShown: false }} />
              <Stack.Screen name="shop/register-shop" options={{ headerShown: false }} />
              <Stack.Screen name="profile/index" options={{ headerShown: false }} />
              <Stack.Screen name="shop/shop-dashboard" options={{ headerShown: false }} />
              <Stack.Screen name="product/add-product" options={{ headerShown: false }} />
              <Stack.Screen name="place-reservation/index" options={{ headerShown: false }} />

              {/* Admin */}
              <Stack.Screen name="user-management/index" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style="auto" />
          </AuthProvider>
        </QueryClientProvider>
        
      </Provider>
      
    </ThemeProvider>
  );
}
