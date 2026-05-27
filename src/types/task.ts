export type TaskSyncStatus = "synced" | "pending_create" | "pending_update" | "pending_delete";

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  deletedAt: string | null;
  syncStatus: TaskSyncStatus;
};

export type TaskFormValues = {
  title: string;
  description: string;
  dueDate?: string | null;
};
