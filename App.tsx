import React, { useEffect } from "react";
import "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";

import RootNavigator from "./src/navigation/RootNavigator";
import { store } from "./src/redux/store";

import { initializeNotifications } from "./src/services/notificationService";
import { initializeTaskStorage } from "./src/services/taskService";

export default function App() {
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initializeTaskStorage();
        await initializeNotifications();
      } catch (error) {
        console.log("App initialization error:", error);
      }
    };

    initializeApp();
  }, []);

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </Provider>
    </SafeAreaProvider>
  );
}
