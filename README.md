# Task Manager App

A cross-platform React Native task management application built with Expo. This application is designed with an **offline-first** architecture, ensuring users can create, edit, and manage their tasks regardless of network connectivity, while seamlessly syncing to the cloud when online.

## 🏗 Architecture Choice

The core architecture relies on an **Offline-First Synchronization Model**:

1. **Local SQLite Database:** Expo SQLite is used as the absolute source of truth for the UI. All reads and writes happen instantly against the local database, guaranteeing zero latency and offline capability.
2. **Sync Status Flags:** Each task in the local database has a `sync_status` (`synced`, `pending_create`, `pending_update`, `pending_delete`).
3. **Background Syncing:** When the device regains network connectivity (detected via `NetInfo`), a sync service pushes all pending local changes to Firebase Firestore and pulls down any newer remote tasks, automatically resolving the state.

This approach provides a drastically better user experience than direct cloud writes (which block the UI or fail offline) and ensures data integrity.

## 📚 Libraries Used

- **Expo / React Native:** Core framework for cross-platform development.
- **Firebase Auth (`firebase/auth`):** For secure Email/Password authentication.
- **Firebase Firestore (`firebase/firestore`):** Cloud NoSQL database for syncing user tasks.
- **Expo SQLite (`expo-sqlite`):** For robust local data persistence.
- **Redux Toolkit (`@reduxjs/toolkit`):** For scalable, predictable global state management (managing Auth state, loading states, and triggering sync thunks).
- **React Navigation (`@react-navigation/native`):** For routing, structured cleanly into an `AuthStack` and `AppStack`.
- **Expo Notifications (`expo-notifications`):** For scheduling and triggering local push notifications for task reminders.
- **React Native Async Storage:** Used to persist the Firebase Auth session across app restarts.
- **React Native NetInfo:** To actively monitor network state changes and trigger cloud syncs.

## 🚀 How to Run the App

This project uses dynamic environment configurations (`app.config.ts`) to seamlessly switch between Development, Staging, and Production environments.

### 1. Environment Variables

You must set up your environment variables before running the app.

1. Copy the `.env.example` file and rename it to `.env`.
2. Fill in your Firebase project credentials.
3. For environment-specific overrides, refer to the provided `.env.development`, `.env.staging`, and `.env.production` templates.

### 2. Installation

```bash
npm install
```

### 3. Running Specific Environments

The `package.json` contains scripts to boot the app with the correct environment variables injected:

**Development:**

```bash
npm run start:dev
# or
npm run ios
npm run android
```

**Staging:**

```bash
npm run start:staging
# or
npm run ios:staging
npm run android:staging
```

**Production:**

```bash
npm run start:prod
# or
npm run ios:prod
npm run android:prod
```

## ⚠️ Known Limitations

- **Conflict Resolution:** If a user logs into two devices simultaneously and modifies the exact same task while entirely offline on both, the sync service uses a "last-write-wins" strategy based on the `updatedAt` timestamp. More complex merging logic is not implemented.
- **Attachment Support:** The current schema supports text-based tasks. Media attachments (images/files) are not currently supported by the local SQLite schema or the syncing mechanism.
- **Pagination:** For massive accounts (10,000+ tasks), the initial sync from Firestore pulls all tasks at once rather than paginating. However, the local UI uses optimized `FlatList` rendering to maintain 60fps regardless of list size.
- **Expo Go Notifications Warning:** When running the app, Expo Go (SDK 53+) will show a terminal warning stating that push notifications are not supported. However, because this app specifically utilizes _local_ scheduled notifications for task reminders (rather than _remote_ push notifications), they will still successfully trigger and display on your device despite this warning.
