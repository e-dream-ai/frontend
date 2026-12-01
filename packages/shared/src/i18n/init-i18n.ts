import i18n from "i18next";
import type { ResourceLanguage } from "i18next";
import { initReactI18next } from "react-i18next";
import { IS_PRODUCTION, IS_STAGE } from "../constants/env.constants";
import sharedStrings from "./en.json";

const LANGUAGE = "en";
const NAMESPACE = "translation";

export const initI18n = (appStrings: ResourceLanguage[string] = {}) => {
  void i18n.use(initReactI18next).init({
    resources: { [LANGUAGE]: { [NAMESPACE]: appStrings } },
    lng: LANGUAGE,
    fallbackLng: LANGUAGE,
    returnEmptyString: false,
    debug: !(IS_PRODUCTION || IS_STAGE),
    interpolation: { escapeValue: false },
  });
  i18n.addResourceBundle(LANGUAGE, NAMESPACE, sharedStrings, true, true);
};
