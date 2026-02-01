// App.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import your screens
import Dashboard from "./screens/Dashboard";
import Courses from "./screens/Courses";
import Messages from "./screens/Messages";
import Profile from "./screens/Profile";

// Define types for navigation
export type StackParamList = {
  Dashboard: undefined;
  Courses: undefined;
  Messages: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="Courses" component={Courses} />
        <Stack.Screen name="Messages" component={Messages} />
        <Stack.Screen name="Profile" component={Profile} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}