import { useTranslation } from "react-i18next";
import { Namespace } from "i18n/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type LanguageCode = "en" | "hi";

type TranslationOptions = {
  [key: string]: string | number | boolean | null | undefined;
};

interface UseLocalizationResponse {
  t: (key: string, options?: TranslationOptions) => string;
  changeLanguage: (lng: LanguageCode) => Promise<void>;
}

export const useLocalization = (
  namespace?: Namespace
): UseLocalizationResponse => {
  const { t: i18nT, i18n } = useTranslation<Namespace, undefined>(namespace);

  const t = (key: string, options?: TranslationOptions): string => {
    return i18nT(key, options);
  };

  const changeLanguage = async (lng: LanguageCode): Promise<void> => {
    await i18n.changeLanguage(lng);
    await AsyncStorage.setItem("user-language", lng);
  };

  return { t, changeLanguage };
};
