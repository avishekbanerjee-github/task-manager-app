import type { ExpoConfig } from "expo/config";

type AppEnvironment = "development" | "staging" | "production";

const appEnvironment = (process.env.APP_ENV as AppEnvironment) || "development";

const environmentConfig: Record<
  AppEnvironment,
  {
    appName: string;
    slug: string;
    scheme: string;
    androidPackage: string;
    iosBundleId: string;
    firebase: {
      apiKey: string;
      authDomain: string;
      projectId: string;
      storageBucket: string;
      messagingSenderId: string;
      appId: string;
    };
  }
> = {
  development: {
    appName: "Task Manager Dev",
    slug: "task-manager-dev",
    scheme: "taskmanager-dev",
    androidPackage: "com.taskmanagerapp.dev",
    iosBundleId: "com.taskmanagerapp.dev",
    firebase: {
      apiKey:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_API_KEY ||
        "AIzaSyBplUpTrbUJyg-tYK8UO9CPzrL6f3p4jZI",
      authDomain:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_AUTH_DOMAIN ||
        "taskmanagerapp-2b09e.firebaseapp.com",
      projectId:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_PROJECT_ID || "taskmanagerapp-2b09e",
      storageBucket:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_STORAGE_BUCKET ||
        "taskmanagerapp-2b09e.firebasestorage.app",
      messagingSenderId:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_MESSAGING_SENDER_ID || "24518714154",
      appId:
        process.env.EXPO_PUBLIC_DEV_FIREBASE_APP_ID ||
        "1:24518714154:web:38ff4a01549993c882b453",
    },
  },
  staging: {
    appName: "Task Manager Staging",
    slug: "task-manager-staging",
    scheme: "taskmanager-staging",
    androidPackage: "com.taskmanagerapp.staging",
    iosBundleId: "com.taskmanagerapp.staging",
    firebase: {
      apiKey:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_API_KEY ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_API_KEY ||
        "AIzaSyBplUpTrbUJyg-tYK8UO9CPzrL6f3p4jZI",
      authDomain:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_AUTH_DOMAIN ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_AUTH_DOMAIN ||
        "taskmanagerapp-2b09e.firebaseapp.com",
      projectId:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_PROJECT_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_PROJECT_ID ||
        "taskmanagerapp-2b09e",
      storageBucket:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_STORAGE_BUCKET ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_STORAGE_BUCKET ||
        "taskmanagerapp-2b09e.firebasestorage.app",
      messagingSenderId:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_MESSAGING_SENDER_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_MESSAGING_SENDER_ID ||
        "24518714154",
      appId:
        process.env.EXPO_PUBLIC_STAGING_FIREBASE_APP_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_APP_ID ||
        "1:24518714154:web:38ff4a01549993c882b453",
    },
  },
  production: {
    appName: "Task Manager",
    slug: "task-manager",
    scheme: "taskmanager",
    androidPackage: "com.taskmanagerapp",
    iosBundleId: "com.taskmanagerapp",
    firebase: {
      apiKey:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_API_KEY ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_API_KEY ||
        "AIzaSyBplUpTrbUJyg-tYK8UO9CPzrL6f3p4jZI",
      authDomain:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_AUTH_DOMAIN ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_AUTH_DOMAIN ||
        "taskmanagerapp-2b09e.firebaseapp.com",
      projectId:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_PROJECT_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_PROJECT_ID ||
        "taskmanagerapp-2b09e",
      storageBucket:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_STORAGE_BUCKET ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_STORAGE_BUCKET ||
        "taskmanagerapp-2b09e.firebasestorage.app",
      messagingSenderId:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_MESSAGING_SENDER_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_MESSAGING_SENDER_ID ||
        "24518714154",
      appId:
        process.env.EXPO_PUBLIC_PROD_FIREBASE_APP_ID ||
        process.env.EXPO_PUBLIC_DEV_FIREBASE_APP_ID ||
        "1:24518714154:web:38ff4a01549993c882b453",
    },
  },
};

const currentEnvironmentConfig = environmentConfig[appEnvironment];

const config: ExpoConfig = {
  name: currentEnvironmentConfig.appName,
  slug: currentEnvironmentConfig.slug,
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: currentEnvironmentConfig.scheme,
  userInterfaceStyle: "automatic",
  ios: {
    icon: "./assets/expo.icon",
    bundleIdentifier: currentEnvironmentConfig.iosBundleId,
  },
  android: {
    package: currentEnvironmentConfig.androidPackage,
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    [
      "expo-splash-screen",
      {
        backgroundColor: "#ffffff",
        android: {
          image: "./assets/images/splash-icon.png",
          imageWidth: 76,
        },
      },
    ],
    "expo-sqlite",
    "expo-notifications",
    "@react-native-community/datetimepicker",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    appEnv: appEnvironment,
    firebase: currentEnvironmentConfig.firebase,
  },
};

export default config;
