import "./src/gesture-handler";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { i18n, initializeLanguage } from "./src/i18n/i18n";
import { I18nextProvider } from "react-i18next";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { NavigationContainer } from "@react-navigation/native";

import { RootStack } from "./src/navigations";
import { AuthProvider, ActionCableProvider } from "shared/hooks";
import { DefaultLoader, StyledToast } from "shared/components";
import { SafeAreaProvider } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    "WorkSans-Regular": require("./src/assets/fonts/WorkSans-Regular.ttf"),
    "WorkSans-Italic": require("./src/assets/fonts/WorkSans-Italic.ttf"),
    "WorkSans-Medium": require("./src/assets/fonts/WorkSans-Medium.ttf"),
    "WorkSans-MediumItalic": require("./src/assets/fonts/WorkSans-MediumItalic.ttf"),
    "WorkSans-SemiBold": require("./src/assets/fonts/WorkSans-SemiBold.ttf"),
    "WorkSans-SemiBoldItalic": require("./src/assets/fonts/WorkSans-SemiBoldItalic.ttf"),
    "WorkSans-Bold": require("./src/assets/fonts/WorkSans-Bold.ttf"),
    "WorkSans-BoldItalic": require("./src/assets/fonts/WorkSans-BoldItalic.ttf"),
    "WorkSans-ExtraBold": require("./src/assets/fonts/WorkSans-ExtraBold.ttf"),
    "WorkSans-ExtraBoldItalic": require("./src/assets/fonts/WorkSans-ExtraBoldItalic.ttf"),
  });

  useEffect(() => {
    (async () => {
      if (fontsLoaded || fontError) {
        await SplashScreen.hideAsync();
      }
    })();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    initializeLanguage();
  }, []);

  if (!fontsLoaded) {
    return <DefaultLoader />;
  }

  return (
    <NavigationContainer>
      <GestureHandlerRootView>
        <I18nextProvider i18n={i18n}>
          <KeyboardProvider>
            <SafeAreaProvider>
              <AuthProvider>
                <ActionCableProvider>
                  <RootStack />
                  <StyledToast />
                </ActionCableProvider>
              </AuthProvider>
            </SafeAreaProvider>
          </KeyboardProvider>
        </I18nextProvider>
      </GestureHandlerRootView>
    </NavigationContainer>
  );
}
