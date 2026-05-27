import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { Suspense, lazy } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const LoginScreen = lazy(() => import("../screens/auth/LoginScreen"));
const SignUpScreen = lazy(() => import("../screens/auth/SignUpScreen"));

const Stack = createNativeStackNavigator();

const Loader = () => (
  <View style={styles.loaderContainer}>
    <ActivityIndicator size="large" color="#2563EB" />
  </View>
);

const AuthNavigator = () => {
  return (
    <Suspense fallback={<Loader />}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />

        <Stack.Screen name="SignUp" component={SignUpScreen} />
      </Stack.Navigator>
    </Suspense>
  );
};

export default AuthNavigator;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
