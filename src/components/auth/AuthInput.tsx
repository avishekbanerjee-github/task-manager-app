import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { useTheme } from "../../hooks/use-theme";

type AuthInputProps = TextInputProps & {
  label: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
};

const AuthInput = ({
  label,
  iconName,
  secureTextEntry,
  style,
  ...props
}: AuthInputProps) => {
  const theme = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const shouldShowPasswordToggle = Boolean(secureTextEntry);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.inputBackground,
            borderColor: theme.inputBorder,
          },
        ]}
      >
        <Ionicons
          name={iconName}
          size={20}
          color={theme.textSecondary}
          style={styles.leftIcon}
        />

        <TextInput
          placeholderTextColor={theme.placeholder}
          style={[styles.input, { color: theme.text }, style]}
          secureTextEntry={
            shouldShowPasswordToggle ? !isPasswordVisible : secureTextEntry
          }
          {...props}
        />

        {shouldShowPasswordToggle ? (
          <Pressable
            onPress={() => setIsPasswordVisible((currentValue) => !currentValue)}
            style={styles.rightIconButton}
          >
            <Ionicons
              name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={theme.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default AuthInput;

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },

  inputWrapper: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  leftIcon: {
    marginLeft: 16,
    marginRight: 12,
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    paddingRight: 16,
  },

  rightIconButton: {
    height: "100%",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
});
