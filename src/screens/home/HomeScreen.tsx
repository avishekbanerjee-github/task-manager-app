import { Ionicons } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import React, { useEffect } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TaskCard from "../../components/tasks/TaskCard";
import { useTheme } from "../../hooks/use-theme";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { logoutCurrentUser } from "../../redux/slices/authSlice";
import {
  deleteTaskThunk,
  loadTasks,
  syncTasksThunk,
  toggleTaskThunk,
} from "../../redux/slices/taskSlice";
import { appEnv } from "../../config/env";
import { Task } from "../../types/task";

const HomeScreen = ({ navigation }: any) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((state) => state.auth);
  const { tasks, isSyncing, lastSyncedAt } = useAppSelector(
    (state) => state.tasks,
  );

  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    dispatch(loadTasks(user.uid));
    dispatch(syncTasksThunk(user.uid));

    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        dispatch(syncTasksThunk(user.uid));
      }
    });

    return unsubscribe;
  }, [dispatch, user?.uid]);

  const handleToggleComplete = (task: Task) => {
    if (!user?.uid) {
      return;
    }

    dispatch(
      toggleTaskThunk({
        userId: user.uid,
        taskId: task.id,
        isCompleted: !task.isCompleted,
      }),
    );
  };

  const handleDeleteTask = (task: Task) => {
    if (!user?.uid) {
      return;
    }

    Alert.alert("Delete task", `Remove "${task.title}" from your list?`, [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          dispatch(
            deleteTaskThunk({
              userId: user.uid,
              taskId: task.id,
            }),
          );
        },
      },
    ]);
  };

  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const pendingCount = tasks.length - completedCount;
  const reminderCount = tasks.filter(
    (task) => Boolean(task.dueDate) && !task.isCompleted,
  ).length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.headerWrapper}>
        <View style={styles.topBar}>
          <View style={styles.profileSection}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.avatarText, { color: theme.primaryStrong }]}>
                {(user?.displayName || user?.email || "T")
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </Text>
            </View>

            <View style={styles.profileTextGroup}>
              <Text style={[styles.greeting, { color: theme.textSecondary }]}>
                Welcome back
              </Text>
              <Text
                style={[styles.name, { color: theme.text }]}
                numberOfLines={1}
              >
                {user?.displayName || user?.email || "Task Manager User"}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <View
              style={[
                styles.bellButton,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name="notifications-outline" size={20} color={theme.text} />
              {reminderCount > 0 ? (
                <View
                  style={[
                    styles.notificationBadge,
                    { backgroundColor: theme.danger },
                  ]}
                >
                  <Text style={[styles.notificationBadgeText, { color: theme.primaryText }]}>
                    {reminderCount > 9 ? "9+" : reminderCount}
                  </Text>
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              style={[
                styles.logoutButton,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
              onPress={() => dispatch(logoutCurrentUser())}
              disabled={isLoading}
            >
              <Ionicons name="log-out-outline" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews={true}
        ListHeaderComponent={
          <>
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.cardStrong },
              ]}
            >
              <Text style={[styles.heroEyebrow, { color: theme.badgeText }]}>
                Task Flow
              </Text>
              <Text style={[styles.heroTitle, { color: theme.primaryText }]}>
                Offline-first tasks with automatic cloud sync.
              </Text>
              <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>
                Add, update, or complete tasks locally and let Firestore catch
                up when you are online.
              </Text>

              <View style={styles.syncRow}>
                <View
                  style={[
                    styles.syncBadge,
                    { backgroundColor: theme.badgeSurface },
                  ]}
                >
                  <Ionicons
                    name={isSyncing ? "sync-outline" : "cloud-done-outline"}
                    size={14}
                    color={theme.badgeText}
                  />
                  <Text style={[styles.syncBadgeText, { color: theme.badgeText }]}>
                    {isSyncing ? "Syncing..." : "Local + Cloud Ready"}
                  </Text>
                </View>

                <Text style={[styles.syncMeta, { color: theme.textSecondary }]}>
                  {lastSyncedAt
                    ? `Last sync ${new Date(lastSyncedAt).toLocaleTimeString()}`
                    : "Sync pending"}
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.infoSurface },
                ]}
              >
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {tasks.length}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Total Tasks
                </Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.successSurface },
                ]}
              >
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {completedCount}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Completed
                </Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.warningSurface },
                ]}
              >
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {pendingCount}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Pending
                </Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Your Tasks
              </Text>
              <View style={styles.sectionActions}>
                <View
                  style={[
                    styles.envBadge,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.envBadgeText, { color: theme.textSecondary }]}>
                    {appEnv}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.refreshButton,
                    { backgroundColor: theme.backgroundElement },
                  ]}
                  onPress={() => user?.uid && dispatch(syncTasksThunk(user.uid))}
                >
                  <Ionicons name="refresh-outline" size={18} color={theme.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggleComplete={handleToggleComplete}
            onEdit={(task) =>
              navigation.navigate("EditTask", { taskId: task.id })
            }
            onDelete={handleDeleteTask}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="file-tray-outline" size={42} color={theme.placeholder} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No tasks yet
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Create your first task to start building momentum.
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[
          styles.floatingButton,
          {
            backgroundColor: theme.primary,
            shadowColor: theme.primary,
          },
        ]}
        onPress={() => navigation.navigate("AddTask")}
      >
        <Ionicons name="add" size={28} color={theme.primaryText} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 110,
  },

  headerWrapper: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  profileSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    marginRight: 14,
  },

  avatarText: {
    fontSize: 20,
    fontWeight: "800",
  },

  profileTextGroup: {
    flex: 1,
  },

  greeting: {
    fontSize: 14,
    marginBottom: 4,
  },

  name: {
    fontSize: 24,
    fontWeight: "800",
  },

  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    marginRight: 10,
    position: "relative",
  },

  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },

  notificationBadgeText: {
    fontSize: 10,
    fontWeight: "800",
  },

  heroCard: {
    borderRadius: 30,
    padding: 22,
    marginBottom: 18,
  },

  heroEyebrow: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  heroTitle: {
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 34,
    marginBottom: 10,
  },

  heroSubtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 16,
  },

  syncRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },

  syncBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },

  syncBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 6,
  },

  syncMeta: {
    fontSize: 12,
    fontWeight: "600",
  },

  statsRow: {
    flexDirection: "row",
    marginBottom: 22,
    gap: 10,
  },

  statCard: {
    flex: 1,
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 14,
  },

  statValue: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 6,
  },

  statLabel: {
    fontSize: 13,
    fontWeight: "700",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
  },

  envBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 10,
    borderWidth: 1,
  },

  envBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  refreshButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyState: {
    marginTop: 60,
    alignItems: "center",
    paddingHorizontal: 30,
  },

  emptyTitle: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 22,
    fontWeight: "800",
  },

  emptySubtitle: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },

  floatingButton: {
    position: "absolute",
    right: 24,
    bottom: 28,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  },
});
