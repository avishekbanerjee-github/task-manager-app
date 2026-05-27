import { getDatabase } from "./sqlite";
import { Task, TaskFormValues, TaskSyncStatus } from "../types/task";

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  is_completed: number;
  created_at: string;
  updated_at: string;
  due_date: string | null;
  deleted_at: string | null;
  sync_status: TaskSyncStatus;
  notification_id: string | null;
};

const mapTaskRow = (row: TaskRow): Task => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  description: row.description,
  isCompleted: Boolean(row.is_completed),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  dueDate: row.due_date,
  deletedAt: row.deleted_at,
  syncStatus: row.sync_status,
});

const generateTaskId = () =>
  `task_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

export const getTasksByUser = async (userId: string) => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TaskRow>(
    `
      SELECT *
      FROM tasks
      WHERE user_id = ? AND deleted_at IS NULL
      ORDER BY is_completed ASC, updated_at DESC
    `,
    [userId]
  );

  return rows.map(mapTaskRow);
};

export const getTaskById = async (taskId: string) => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<TaskRow>(
    `
      SELECT *
      FROM tasks
      WHERE id = ?
    `,
    [taskId]
  );

  return row ? mapTaskRow(row) : null;
};

export const getPendingTasksByUser = async (userId: string) => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<TaskRow>(
    `
      SELECT *
      FROM tasks
      WHERE user_id = ? AND sync_status != 'synced'
    `,
    [userId]
  );

  return rows.map(mapTaskRow);
};

export const createTask = async (userId: string, values: TaskFormValues) => {
  const db = await getDatabase();
  const timestamp = new Date().toISOString();
  const id = generateTaskId();

  await db.runAsync(
    `
      INSERT INTO tasks (
        id,
        user_id,
        title,
        description,
        is_completed,
        created_at,
        updated_at,
        due_date,
        deleted_at,
        sync_status,
        notification_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      id,
      userId,
      values.title.trim(),
      values.description.trim(),
      0,
      timestamp,
      timestamp,
      values.dueDate?.trim() || null,
      null,
      "pending_create",
      null,
    ]
  );

  return getTaskById(id);
};

export const updateTask = async (
  taskId: string,
  userId: string,
  values: TaskFormValues
) => {
  const db = await getDatabase();
  const existingTask = await getTaskById(taskId);

  if (!existingTask) {
    return null;
  }

  const nextSyncStatus: TaskSyncStatus =
    existingTask.syncStatus === "pending_create"
      ? "pending_create"
      : "pending_update";

  await db.runAsync(
    `
      UPDATE tasks
      SET title = ?,
          description = ?,
          due_date = ?,
          updated_at = ?,
          sync_status = ?
      WHERE id = ? AND user_id = ?
    `,
    [
      values.title.trim(),
      values.description.trim(),
      values.dueDate?.trim() || null,
      new Date().toISOString(),
      nextSyncStatus,
      taskId,
      userId,
    ]
  );

  return getTaskById(taskId);
};

export const toggleTaskCompletion = async (
  taskId: string,
  userId: string,
  isCompleted: boolean
) => {
  const db = await getDatabase();
  const existingTask = await getTaskById(taskId);

  if (!existingTask) {
    return null;
  }

  const nextSyncStatus: TaskSyncStatus =
    existingTask.syncStatus === "pending_create"
      ? "pending_create"
      : "pending_update";

  await db.runAsync(
    `
      UPDATE tasks
      SET is_completed = ?,
          updated_at = ?,
          sync_status = ?
      WHERE id = ? AND user_id = ?
    `,
    [isCompleted ? 1 : 0, new Date().toISOString(), nextSyncStatus, taskId, userId]
  );

  return getTaskById(taskId);
};

export const softDeleteTask = async (taskId: string, userId: string) => {
  const db = await getDatabase();
  const existingTask = await getTaskById(taskId);

  if (!existingTask) {
    return;
  }

  if (existingTask.syncStatus === "pending_create") {
    await db.runAsync(
      `
        DELETE FROM tasks
        WHERE id = ? AND user_id = ?
      `,
      [taskId, userId]
    );
    return;
  }

  await db.runAsync(
    `
      UPDATE tasks
      SET deleted_at = ?,
          updated_at = ?,
          sync_status = 'pending_delete'
      WHERE id = ? AND user_id = ?
    `,
    [new Date().toISOString(), new Date().toISOString(), taskId, userId]
  );
};

export const upsertTaskFromRemote = async (task: Task) => {
  const db = await getDatabase();

  await db.runAsync(
    `
      INSERT INTO tasks (
        id,
        user_id,
        title,
        description,
        is_completed,
        created_at,
        updated_at,
        due_date,
        deleted_at,
        sync_status,
        notification_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        user_id = excluded.user_id,
        title = excluded.title,
        description = excluded.description,
        is_completed = excluded.is_completed,
        created_at = excluded.created_at,
        updated_at = excluded.updated_at,
        due_date = excluded.due_date,
        deleted_at = excluded.deleted_at,
        sync_status = excluded.sync_status
    `,
    [
      task.id,
      task.userId,
      task.title,
      task.description,
      task.isCompleted ? 1 : 0,
      task.createdAt,
      task.updatedAt,
      task.dueDate,
      task.deletedAt,
      "synced",
      null,
    ]
  );
};

export const updateTaskNotificationId = async (
  taskId: string,
  notificationId: string | null
) => {
  const db = await getDatabase();

  await db.runAsync(
    `
      UPDATE tasks
      SET notification_id = ?
      WHERE id = ?
    `,
    [notificationId, taskId]
  );
};

export const getTaskNotificationId = async (taskId: string) => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ notification_id: string | null }>(
    `
      SELECT notification_id
      FROM tasks
      WHERE id = ?
    `,
    [taskId]
  );

  return row?.notification_id ?? null;
};
