import { SQLiteDatabase, openDatabaseAsync } from "expo-sqlite";

let databaseInstance: SQLiteDatabase | null = null;

const ensureReminderColumn = async (db: SQLiteDatabase) => {
  const columns = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(tasks)"
  );
  const hasReminderColumn = columns.some((column) => column.name === "notification_id");

  if (!hasReminderColumn) {
    await db.execAsync(
      "ALTER TABLE tasks ADD COLUMN notification_id TEXT;"
    );
  }
};

export const getDatabase = async () => {
  if (databaseInstance) {
    return databaseInstance;
  }

  databaseInstance = await openDatabaseAsync("task-manager.db");

  await databaseInstance.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      is_completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      due_date TEXT,
      deleted_at TEXT,
      sync_status TEXT NOT NULL DEFAULT 'synced',
      notification_id TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_sync_status ON tasks(sync_status);
  `);

  await ensureReminderColumn(databaseInstance);

  return databaseInstance;
};
