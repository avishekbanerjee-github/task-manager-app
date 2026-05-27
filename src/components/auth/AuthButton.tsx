import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import { useTheme } from "../../hooks/use-theme";

type AuthButtonProps = TouchableOpacityProps & {
  title: string;
};

const AuthButton = ({ title, style, disabled, ...props }: AuthButtonProps) => {
  const theme = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.button,
        {
          backgroundColor: theme.primaryStrong,
          shadowColor: theme.primaryStrong,
        },
        disabled && styles.buttonDisabled,
        style,
      ]}
      disabled={disabled}
      {...props}
    >
      <Text style={[styles.buttonText, { color: theme.primaryText }]}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AuthButton;

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },

  buttonDisabled: {
    opacity: 0.7,
  },
});
