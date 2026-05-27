import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AuthButton from "../../components/auth/AuthButton";
import AuthInput from "../../components/auth/AuthInput";
import AuthTextLink from "../../components/auth/AuthTextLink";
import { useTheme } from "../../hooks/use-theme";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { clearAuthError, loginUser } from "../../redux/slices/authSlice";

const LoginScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Please enter your email and password.");
      return;
    }

    const resultAction = await dispatch(loginUser({ email, password }));

    if (loginUser.rejected.match(resultAction)) {
      Alert.alert(
        "Login failed",
        (resultAction.payload as string) ?? "Unable to log in.",
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={[styles.title, { color: theme.text }]}>
            Task Manager
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Login to continue managing your tasks
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <AuthInput
            label="Email"
            iconName="mail-outline"
            placeholder="Enter your email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (error) {
                dispatch(clearAuthError());
              }
            }}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <AuthInput
            label="Password"
            iconName="lock-closed-outline"
            placeholder="Enter your password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (error) {
                dispatch(clearAuthError());
              }
            }}
            secureTextEntry
          />

          <AuthButton
            title={isLoading ? "Logging in..." : "Login"}
            onPress={handleLogin}
            disabled={isLoading}
          />

          {/* Signup */}
          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              Don’t have an account?
            </Text>

            <AuthTextLink
              title=" Sign Up"
              onPress={() => navigation.navigate("SignUp")}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  headerContainer: {
    marginBottom: 40,
  },

  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },

  formContainer: {
    width: "100%",
  },

  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },

  footerText: {
    fontSize: 14,
  },
});
