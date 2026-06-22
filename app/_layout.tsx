import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard" options={{ headerShown: false }} />
          <Stack.Screen name="courses" options={{ headerShown: false }} />
            <Stack.Screen name="timetable" options={{ headerShown: false }} />
            <Stack.Screen name="performance" options={{ headerShown: false }} />
              <Stack.Screen name="transcript" options={{ headerShown: false }} />
                <Stack.Screen name="messages" options={{ headerShown: false }} />
                  <Stack.Screen name="finance" options={{ headerShown: false }} />
                   <Stack.Screen name="intro" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}