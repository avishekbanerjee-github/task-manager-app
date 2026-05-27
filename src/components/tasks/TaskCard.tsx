import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "../../hooks/use-theme";
import { Task } from "../../types/task";

type TaskCardProps = {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

const formatDueDate = (dueDate: string | null) => {
  if (!dueDate) {
    return null;
  }

  return new Date(dueDate).toLocaleDateString();
};

const TaskCard = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.borderMuted,
          shadowColor: theme.shadow,
        },
        task.isCompleted && { backgroundColor: theme.card },
      ]}
    >
      <Pressable
        style={styles.statusButton}
        onPress={() => onToggleComplete(task)}
      >
        <Ionicons
          name={task.isCompleted ? "checkmark-circle" : "ellipse-outline"}
          size={26}
          color={task.isCompleted ? theme.success : theme.placeholder}
        />
      </Pressable>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text
            style={[
              styles.title,
              { color: theme.text },
              task.isCompleted && [styles.titleCompleted, { color: theme.textSecondary }],
            ]}
          >
            {task.title}
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => onEdit(task)}
              style={[styles.iconButton, { backgroundColor: theme.card }]}
            >
              <Ionicons name="create-outline" size={18} color={theme.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onDelete(task)}
              style={[styles.iconButton, { backgroundColor: theme.card }]}
            >
              <Ionicons name="trash-outline" size={18} color={theme.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {task.description ? (
          <Text
            style={[
              styles.description,
              { color: theme.textSecondary },
              task.isCompleted && styles.descriptionCompleted,
            ]}
          >
            {task.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: theme.badgeSurface }]}>
            <Text style={[styles.badgeText, { color: theme.badgeText }]}>
              {task.isCompleted ? "Completed" : "In Progress"}
            </Text>
          </View>

          {formatDueDate(task.dueDate) ? (
            <Text style={[styles.dueDate, { color: theme.textSecondary }]}>
              Due {formatDueDate(task.dueDate)}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default TaskCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 4,
  },

  statusButton: {
    marginRight: 14,
    paddingTop: 2,
  },

  content: {
    flex: 1,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    marginRight: 12,
  },

  titleCompleted: {
    textDecorationLine: "line-through",
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },

  descriptionCompleted: {
    opacity: 0.7,
  },

  actions: {
    flexDirection: "row",
  },

  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },

  dueDate: {
    fontSize: 12,
    fontWeight: "600",
  },
});
