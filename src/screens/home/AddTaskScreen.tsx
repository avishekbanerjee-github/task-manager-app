import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import AuthButton from "../../components/auth/AuthButton";
import TaskDateField from "../../components/tasks/TaskDateField";
import TaskFormField from "../../components/tasks/TaskFormField";
import { useTheme } from "../../hooks/use-theme";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { createTaskThunk } from "../../redux/slices/taskSlice";

const AddTaskScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.tasks);
  const user = useAppSelector((state) => state.auth.user);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const handleCreateTask = async () => {
    if (!user?.uid) {
      Alert.alert("Session expired", "Please log in again.");
      return;
    }

    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a title for your task.");
      return;
    }

    const result = await dispatch(
      createTaskThunk({
        userId: user.uid,
        values: {
          title,
          description,
          dueDate: dueDate || null,
        },
      })
    );

    if (createTaskThunk.rejected.match(result)) {
      Alert.alert(
        "Unable to create task",
        (result.payload as string) ?? "Please try again."
      );
      return;
    }

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, { backgroundColor: theme.backgroundElement }]}
          >
            <Ionicons name="arrow-back" size={20} color={theme.text} />
          </TouchableOpacity>

          <Text style={[styles.title, { color: theme.text }]}>New Task</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Capture what needs to be done and keep it ready for sync.
          </Text>
        </View>

        <View
          style={[
            styles.formCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <TaskFormField
            label="Title"
            placeholder="Finish weekly planning"
            value={title}
            onChangeText={setTitle}
          />

          <TaskFormField
            label="Description"
            placeholder="Add details, notes, or next steps"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <TaskDateField
            label="Due Date (Optional)"
            value={dueDate}
            onChange={setDueDate}
          />

          <AuthButton
            title={isLoading ? "Saving task..." : "Create Task"}
            onPress={handleCreateTask}
            disabled={isLoading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddTaskScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },

  hero: {
    marginTop: 20,
    marginBottom: 24,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },

  formCard: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
  },
});
