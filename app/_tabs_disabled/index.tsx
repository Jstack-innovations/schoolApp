import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.logoBox}>
        <Text style={styles.logoText}>SchoolApp</Text>
      </View>

      <Text style={styles.title}>Welcome to SchoolApp</Text>
      <Text style={styles.subtitle}>
        Check results, fees, attendance and more.
      </Text>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Register</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Built for schools in Nigeria 🇳🇬
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0C10",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  logoBox: {
    width: 110,
    height: 110,
    borderRadius: 25,
    backgroundColor: "#1F2833",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  logoText: {
    color: "#66FCF1",
    fontSize: 24,
    fontWeight: "700",
  },
  title: {
    color: "#C5C6C7",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: {
    color: "#A7A9AC",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
  },
  buttonGroup: {
    width: "100%",
  },
  primaryBtn: {
    backgroundColor: "#66FCF1",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  primaryBtnText: {
    color: "#0B0C10",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  secondaryBtn: {
    borderColor: "#66FCF1",
    borderWidth: 2,
    padding: 15,
    borderRadius: 10,
  },
  secondaryBtnText: {
    color: "#66FCF1",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  footer: {
    color: "#A7A9AC",
    fontSize: 12,
    position: "absolute",
    bottom: 25,
  },
});