import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTheme } from "../../hooks/use-theme";

type TaskDateFieldProps = {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
};

const formatDate = (value: string) => {
  if (!value) {
    return "Select a due date";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Select a due date";
  }

  return parsedDate.toLocaleDateString();
};

const TaskDateField = ({ label, value, onChange }: TaskDateFieldProps) => {
  const theme = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  const selectedDate = useMemo(() => {
    if (!value) {
      return new Date();
    }

    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
  }, [value]);

  const handleDateChange = (_event: unknown, nextDate?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (!nextDate) {
      return;
    }

    onChange(nextDate.toISOString());
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>

      <Pressable
        style={[
          styles.field,
          {
            backgroundColor: theme.inputBackground,
            borderColor: theme.inputBorder,
          },
        ]}
        onPress={() => setShowPicker(true)}
      >
        <View style={styles.fieldContent}>
          <Ionicons
            name="calendar-outline"
            size={18}
            color={theme.textSecondary}
          />
          <Text
            style={[
              styles.value,
              { color: theme.text },
              !value && [styles.placeholder, { color: theme.placeholder }],
            ]}
          >
            {formatDate(value)}
          </Text>
        </View>

        {value ? (
          <Pressable
            hitSlop={8}
            onPress={() => onChange("")}
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={theme.placeholder}
            />
          </Pressable>
        ) : (
          <Ionicons name="chevron-down" size={18} color={theme.placeholder} />
        )}
      </Pressable>

      {showPicker ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      ) : null}
    </View>
  );
};

export default TaskDateField;

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  field: {
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  fieldContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  value: {
    marginLeft: 10,
    fontSize: 15,
    fontWeight: "600",
  },

  placeholder: {
    fontWeight: "500",
  },

  clearButton: {
    paddingLeft: 12,
  },
});
