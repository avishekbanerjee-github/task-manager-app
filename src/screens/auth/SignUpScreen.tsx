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
import { clearAuthError, signUpUser } from "../../redux/slices/authSlice";

const SignUpScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing details", "Please fill in all the fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Passwords do not match.");
      return;
    }

    const resultAction = await dispatch(signUpUser({ fullName, email, password }));

    if (signUpUser.rejected.match(resultAction)) {
      Alert.alert(
        "Signup failed",
        (resultAction.payload as string) ?? "Unable to sign up."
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
        <View style={styles.headerContainer}>
          <Text style={[styles.title, { color: theme.text }]}>Create Account</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Sign up to start organizing your tasks and staying on track
          </Text>
        </View>

        <View style={styles.formContainer}>
          <AuthInput
            label="Full Name"
            iconName="person-outline"
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={(value) => {
              setFullName(value);
              if (error) {
                dispatch(clearAuthError());
              }
            }}
            autoCapitalize="words"
          />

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
            placeholder="Create a password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              if (error) {
                dispatch(clearAuthError());
              }
            }}
            secureTextEntry
          />

          <AuthInput
            label="Confirm Password"
            iconName="shield-checkmark-outline"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              if (error) {
                dispatch(clearAuthError());
              }
            }}
            secureTextEntry
          />

          <AuthButton
            title={isLoading ? "Creating account..." : "Create Account"}
            onPress={handleSignUp}
            disabled={isLoading}
          />

          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              Already have an account?
            </Text>

            <AuthTextLink
              title=" Login"
              onPress={() => navigation.navigate("Login")}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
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
