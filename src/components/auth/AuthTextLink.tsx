import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from "react-native";
import { useTheme } from "../../hooks/use-theme";

type AuthTextLinkProps = TouchableOpacityProps & {
  title: string;
};

const AuthTextLink = ({ title, style, ...props }: AuthTextLinkProps) => {
  const theme = useTheme();

  return (
    <TouchableOpacity activeOpacity={0.8} style={style} {...props}>
      <Text style={[styles.text, { color: theme.primaryStrong }]}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AuthTextLink;

const styles = StyleSheet.create({
  text: {
    fontSize: 14,
    fontWeight: "700",
  },
});
