import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";

type Props = {
  label: string;
  value: number;
};

const SIZE = 60;
const STROKE_WIDTH = 8;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function BehaviourRing({ label, value }: Props) {
  const progress = CIRCUMFERENCE - (CIRCUMFERENCE * value) / 100;

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        {/* Background ring */}
        <Circle
          stroke="#2A2A2A"
          fill="none"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
        />

        {/* Progress ring */}
        <Circle
          stroke="#6f4a2d"
          fill="none"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={progress}
          strokeLinecap="round"
          rotation="-90"
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>

      {/* Center Value */}
      <View style={styles.center}>
        <Text style={styles.value}>{value.toFixed(1)}</Text>
      </View>

      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 110,
    alignItems: "center",
    marginBottom: 20,
  },
  center: {
    position: "absolute",
    top: 22,
  },
  value: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  label: {
    color: "#C9B59C",
    marginTop: 6,
    textAlign: "center",
    fontSize: 12,
  },
});
