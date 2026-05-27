import NetInfo from "@react-native-community/netinfo";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";

import {
  getPendingTasksByUser,
  getTaskById,
  upsertTaskFromRemote,
} from "../database/taskRepository";
import { firestore } from "../config/firebase";
import { Task } from "../types/task";

const TASKS_COLLECTION = "tasks";

const isRemoteTaskNewer = (remoteTask: Task, localTask: Task | null) => {
  if (!localTask) {
    return true;
  }

  if (localTask.syncStatus !== "synced") {
    return false;
  }

  return remoteTask.updatedAt > localTask.updatedAt;
};

export const syncTasksForUser = async (userId: string) => {
  const networkState = await NetInfo.fetch();

  if (!networkState.isConnected) {
    return;
  }

  // 1. Push local pending changes to Firebase
  const pendingTasks = await getPendingTasksByUser(userId);

  for (const task of pendingTasks) {
    await setDoc(doc(firestore, TASKS_COLLECTION, task.id), {
      id: task.id,
      userId: task.userId,
      title: task.title,
      description: task.description,
      isCompleted: task.isCompleted,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      dueDate: task.dueDate,
      deletedAt: task.deletedAt,
    });

    // Mark as synced locally after pushing
    await upsertTaskFromRemote({
      ...task,
      syncStatus: "synced",
    });
  }

  // 2. Pull remote changes from Firebase
  const remoteSnapshot = await getDocs(
    query(collection(firestore, TASKS_COLLECTION), where("userId", "==", userId))
  );

  for (const remoteDocument of remoteSnapshot.docs) {
    const remoteTask = remoteDocument.data() as Task;
    const localTask = await getTaskById(remoteTask.id);

    if (isRemoteTaskNewer(remoteTask, localTask)) {
      await upsertTaskFromRemote({
        ...remoteTask,
        syncStatus: "synced",
      });
    }
  }
};
