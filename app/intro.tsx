import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

export default function DarkWelcomeScreen() {
  const router = useRouter(); // ✅ Router

  return (
    <ImageBackground
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbg.jpg" }}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Dark gradient overlay */}
      <LinearGradient
        colors={[
          "rgba(0,0,0,1)",
          "rgba(0,0,0,0.9)",
          "rgba(0,0,0,0.7)",
          "rgba(0,0,0,0.4)",
          "rgba(0,0,0,0.60)",
        ]}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      {/* User Image */}
      <Image
        source={{
          uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/coursesfooter.png",
        }}
        style={styles.avatar}
        resizeMode="contain"
      />

      {/* Overlay Card */}
      <View style={styles.overlayCard}>
        <Text style={styles.title}>Thrilled to Join</Text>
        <Text style={styles.titleBold}>Your Learning Journey!</Text>
        <Text style={styles.subtitle}>
          Excited to join your journey, making learning easy and fun as we reach goals together.
        </Text>

        <TouchableOpacity 
          style={styles.button} 
          onPress={() => router.push("/login")} // ✅ Navigate to login
        >
          <Text style={styles.buttonText}>Continue</Text>
          <Text style={styles.buttonArrow}>››</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    backgroundColor: "#121212",
  },
  avatar: {
    width: 500,
    height: 500,
    position: "absolute",
    top: 50,
    zIndex: 1,
  },
  overlayCard: {
    width: "90%",
    backgroundColor: "rgba(0,0,0,0.95)",
    borderRadius: 30,
    paddingVertical: 80,
    paddingHorizontal: 20,
    alignItems: "center",
    zIndex: 2,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
  title: {
    fontSize: 24,
    color: "beige",
    fontWeight: "900",
    textAlign: "center",
  },
  titleBold: {
    fontSize: 28,
    color: "#ddd",
    fontWeight: "700",
    textAlign: "center",
    marginTop: 5,
  },
  subtitle: {
    fontSize: 14,
    color: "peru",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "beige",
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 50,
    marginTop: 30,
  },
  buttonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "900",
  },
  buttonArrow: {
    color: "peru",
    fontSize: 20,
    marginLeft: 10,
  },
});