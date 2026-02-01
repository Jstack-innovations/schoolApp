import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function HorizontalBar({ label, value }: any) {
  const widthPercent = Math.min(Math.max(value, 0), 100);

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${widthPercent}%` }]} />
      </View>

      <Text style={styles.value}>{value}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    color: "#fff",
    width: 90,
    fontSize: 12,
  },
  barBg: {
    flex: 1,
    height: 14,
    backgroundColor: "#333",
    borderRadius: 10,
    overflow: "hidden",
    marginHorizontal: 10,
  },
  barFill: {
    height: "100%",
    backgroundColor: "#6f4a2d",
    borderRadius: 10,
  },
  value: {
    color: "#fff",
    width: 40,
    fontSize: 12,
    textAlign: "right",
  },
});
