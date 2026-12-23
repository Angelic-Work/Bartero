import {
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { FormDataProvider } from "./contexts/FormDataContext";
import "react-native-reanimated";
import ProductPostScreen from "@/app/productposts";
import AsyncStorage from '@react-native-async-storage/async-storage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    "Nunito-Bold": require("../assets/fonts/Nunito-Bold.ttf"),
    "Nunito-Black": require("../assets/fonts/Nunito-Black.ttf"),
    "Nunito-Regular": require("../assets/fonts/Nunito.ttf"),
    "Nunito-Italic": require("../assets/fonts/NunitoItalic.ttf"),
    "Nunito-Medium-Italic": require("../assets/fonts/NunitoMediumItalic.ttf"),
  });

  useEffect(() => {
    const clearAsyncStorage = async () => {
      try {
        await AsyncStorage.multiRemove(["authToken", "refreshToken", "username"]);
        console.log("Cleared tokens on app load");
      } catch (e) {
        console.error("Failed to clear storage:", e);
      }
    };

    clearAsyncStorage();
  }, []);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <FormDataProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen
            name="create-listing"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="progress" options={{ headerShown: false }} />
          <Stack.Screen name="accept" options={{ headerShown: false }} />
          <Stack.Screen name="start-trade" options={{ headerShown: false }} />
          <Stack.Screen name="accept-reject" options={{ headerShown: false }} />
          <Stack.Screen name="donations" options={{ headerShown: false }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="review" options={{ headerShown: false }} />
          <Stack.Screen name="singlechat" options={{ headerShown: false }} />
          <Stack.Screen name="yay" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
          <Stack.Screen name="productposts" options={{ headerShown: false }} />
          <Stack.Screen name="profile-preview" options={{ headerShown: false }} />
          <Stack.Screen
            name="signup-more-info"
            options={{ headerShown: false }}
          />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </FormDataProvider>
  );
}
