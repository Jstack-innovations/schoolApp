import React, { useEffect, useRef } from "react";
import { View, Text, ScrollView, Animated, Easing } from "react-native";

export default function SyllabusTicker({ courses }: { courses: any[] }) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  const doubledCourses = [...courses, ...courses]; // repeat for infinite scroll

  useEffect(() => {
    if (!courses.length) return;

    const totalWidth = courses.length * 140; // adjust per item width
    scrollX.setValue(0);

    const animate = Animated.loop(
      Animated.timing(scrollX, {
        toValue: totalWidth,
        duration: totalWidth * 20,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    );

    animate.start();

    const listener = scrollX.addListener(({ value }) => {
      scrollViewRef.current?.scrollTo({ x: value, animated: false });
    });

    return () => {
      animate.stop();
      scrollX.removeListener(listener);
    };
  }, [courses]);

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEnabled={false}
      contentContainerStyle={{ flexDirection: "row", gap: 10, paddingHorizontal: 20 }}
    >
      {doubledCourses.map((course, index) => (
        <View
          key={index}
          style={{
            backgroundColor: "#6f4a2d",
            paddingVertical: 8,
            paddingHorizontal: 15,
            borderRadius: 20,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            {course.course_name}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
