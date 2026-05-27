import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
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
import { updateTaskThunk } from "../../redux/slices/taskSlice";

const EditTaskScreen = ({ navigation, route }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, tasks } = useAppSelector((state) => state.tasks);
  const user = useAppSelector((state) => state.auth.user);
  const taskId = route.params?.taskId as string;

  const currentTask = tasks.find((task) => task.id === taskId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (!currentTask) {
      return;
    }

    setTitle(currentTask.title);
    setDescription(currentTask.description);
    setDueDate(currentTask.dueDate ?? "");
  }, [currentTask]);

  const handleUpdateTask = async () => {
    if (!user?.uid || !currentTask) {
      Alert.alert("Task unavailable", "Please go back and try again.");
      return;
    }

    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a title for your task.");
      return;
    }

    const result = await dispatch(
      updateTaskThunk({
        userId: user.uid,
        taskId: currentTask.id,
        values: {
          title,
          description,
          dueDate: dueDate || null,
        },
      })
    );

    if (updateTaskThunk.rejected.match(result)) {
      Alert.alert(
        "Unable to update task",
        (result.payload as string) ?? "Please try again."
      );
      return;
    }

    navigation.goBack();
  };

  if (!currentTask) {
    return (
      <View
        style={[styles.missingContainer, { backgroundColor: theme.background }]}
      >
        <Text style={[styles.missingTitle, { color: theme.text }]}>
          Task not found
        </Text>
        <Text style={[styles.missingSubtitle, { color: theme.textSecondary }]}>
          This task may have been removed locally.
        </Text>
        <AuthButton title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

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

          <Text style={[styles.title, { color: theme.text }]}>Edit Task</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Update details locally now and let sync carry them online.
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
            title={isLoading ? "Updating task..." : "Save Changes"}
            onPress={handleUpdateTask}
            disabled={isLoading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditTaskScreen;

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

  missingContainer: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  missingTitle: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },

  missingSubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 24,
  },
});
