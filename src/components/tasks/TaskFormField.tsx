import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { useTheme } from "../../hooks/use-theme";

type TaskFormFieldProps = TextInputProps & {
  label: string;
};

const TaskFormField = ({ label, multiline, style, ...props }: TaskFormFieldProps) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.inputBackground,
            borderColor: theme.inputBorder,
            color: theme.text,
          },
          multiline && styles.multilineInput,
          style,
        ]}
        multiline={multiline}
        placeholderTextColor={theme.placeholder}
        textAlignVertical={multiline ? "top" : "center"}
        {...props}
      />
    </View>
  );
};

export default TaskFormField;

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  input: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 15,
  },

  multilineInput: {
    minHeight: 120,
    paddingVertical: 14,
  },
});
