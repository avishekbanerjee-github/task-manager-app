import { getDatabase } from "../database/sqlite";
import {
  createTask,
  getTaskById,
  getTaskNotificationId,
  getTasksByUser,
  softDeleteTask,
  toggleTaskCompletion,
  updateTask,
  updateTaskNotificationId,
} from "../database/taskRepository";
import { TaskFormValues } from "../types/task";
import {
  cancelTaskReminder,
  scheduleTaskReminder,
} from "./notificationService";
import { syncTasksForUser } from "./syncService";

export const initializeTaskStorage = async () => {
  await getDatabase();
};

export const loadTasksForUser = async (userId: string) => {
  return getTasksByUser(userId);
};

export const createTaskForUser = async (
  userId: string,
  values: TaskFormValues,
) => {
  const task = await createTask(userId, values);

  if (task?.dueDate) {
    const notificationId = await scheduleTaskReminder(
      task.id,
      task.title,
      task.dueDate,
    );
    await updateTaskNotificationId(task.id, notificationId);
  }

  return syncAndFetchTasks(userId);
};

export const updateTaskForUser = async (
  userId: string,
  taskId: string,
  values: TaskFormValues,
) => {
  await cancelTaskReminder(await getTaskNotificationId(taskId));
  const updatedTask = await updateTask(taskId, userId, values);

  if (updatedTask?.dueDate) {
    const notificationId = await scheduleTaskReminder(
      updatedTask.id,
      updatedTask.title,
      updatedTask.dueDate,
    );
    await updateTaskNotificationId(updatedTask.id, notificationId);
  } else {
    await updateTaskNotificationId(taskId, null);
  }

  return syncAndFetchTasks(userId);
};

export const toggleTaskForUser = async (
  userId: string,
  taskId: string,
  isCompleted: boolean,
) => {
  await toggleTaskCompletion(taskId, userId, isCompleted);
  return syncAndFetchTasks(userId);
};

export const deleteTaskForUser = async (userId: string, taskId: string) => {
  const notificationId = await getTaskNotificationId(taskId);
  await cancelTaskReminder(notificationId);
  await softDeleteTask(taskId, userId);
  return syncAndFetchTasks(userId);
};

export const getSingleTask = async (taskId: string) => {
  return getTaskById(taskId);
};

export const syncAndFetchTasks = async (userId: string) => {
  await syncTasksForUser(userId);
  return getTasksByUser(userId);
};
