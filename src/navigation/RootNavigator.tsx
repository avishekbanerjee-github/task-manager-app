import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";

import { useTheme } from "../hooks/use-theme";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { setUser } from "../redux/slices/authSlice";

import { subscribeToAuthChanges } from "../services/authService";

const RootNavigator = () => {
  const theme = useTheme();

  const dispatch = useAppDispatch();

  const { isAuthenticated, isInitializing } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      dispatch(
        setUser(
          user
            ? {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
              }
            : null,
        ),
      );
    });

    return unsubscribe;
  }, []);

  if (isInitializing) {
    return (
      <View
        style={[styles.loaderContainer, { backgroundColor: theme.background }]}
      >
        <ActivityIndicator size="large" color={theme.primaryStrong} />
      </View>
    );
  }

  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />;
};

export default RootNavigator;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
