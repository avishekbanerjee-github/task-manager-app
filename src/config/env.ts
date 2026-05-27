import Constants from "expo-constants";

export type AppEnvironment = "development" | "staging" | "production";

type FirebaseRuntimeConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

type ExpoExtraConfig = {
  appEnv?: AppEnvironment;
  firebase?: FirebaseRuntimeConfig;
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExpoExtraConfig;

export const appEnv: AppEnvironment = extra.appEnv ?? "development";

export const firebaseEnv = extra.firebase ?? {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

export const isDevelopment = appEnv === "development";
export const isStaging = appEnv === "staging";
export const isProduction = appEnv === "production";
