import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { resources } from "./resources";
import { LanguageCode } from "shared/hooks";

export const LANGUAGES = ["en", "hi"] as const;

export type Namespace = "languageSelection" | "dashboard" | "doctorlist";

const LANG_STORAGE_KEY = "user-language";
const deviceLocale = Localization.getLocales()[0]?.languageCode;

i18n.use(initReactI18next).init({
  compatibilityJSON: "v3",
  fallbackLng: "en",
  supportedLngs: LANGUAGES,
  lng: deviceLocale || "en",
  resources,
  react: {
    useSuspense: false,
  },
  interpolation: {
    escapeValue: false,
  },
});

export const initializeLanguage = async () => {
  let lng: LanguageCode;
  try {
    const storedLng = (await AsyncStorage.getItem(
      LANG_STORAGE_KEY
    )) as LanguageCode | null;
    lng = storedLng || (deviceLocale as LanguageCode);
    if (!LANGUAGES.includes(lng)) {
      lng = "en";
    }
  } catch (error) {
    console.error("Failed to get stored language:", error);
    lng = "en";
  }

  await i18n.changeLanguage(lng);
};

export { i18n };
