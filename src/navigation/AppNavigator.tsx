import React, { Suspense, lazy } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

const HomeScreen = lazy(() => import("../screens/home/HomeScreen"));
const AddTaskScreen = lazy(() => import("../screens/home/AddTaskScreen"));
const EditTaskScreen = lazy(() => import("../screens/home/EditTaskScreen"));

type AppStackParamList = {
  Home: undefined;
  AddTask: undefined;
  EditTask: {
    taskId: string;
  };
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const Loader = () => (
  <View style={styles.loaderContainer}>
    <ActivityIndicator size="large" color="#2563EB" />
  </View>
);

const AppNavigator = () => {
  return (
    <Suspense fallback={<Loader />}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />

        <Stack.Screen name="AddTask" component={AddTaskScreen} />

        <Stack.Screen name="EditTask" component={EditTaskScreen} />
      </Stack.Navigator>
    </Suspense>
  );
};

export default AppNavigator;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
