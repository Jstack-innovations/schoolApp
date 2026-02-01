import React, { useEffect, useRef, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Animated,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useFonts, Sacramento_400Regular } from "@expo-google-fonts/sacramento";

export default function Splash() {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [letters, setLetters] = useState<string[]>([]);
  const [loaderOpacity] = useState(new Animated.Value(0));

  const [fontsLoaded] = useFonts({
    Sacramento_400Regular,
  });

  const brandText = "Imperial Boosters College";
  const descriptionText =
    "A refined school portal where learning, discipline, and excellence come together.";

  useEffect(() => {
    setLetters(brandText.split(""));

    let i = 0;
    const typeInterval = setInterval(() => {
      setTyped(descriptionText.slice(0, i + 1));
      i++;
      if (i >= descriptionText.length) {
        clearInterval(typeInterval);

        setTimeout(() => {
          Animated.timing(loaderOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }).start();

          // 👇 2.6 seconds (not 26 seconds)
          setTimeout(() => {
            router.push("/login");
          }, 2600);
        }, 600);
      }
    }, 45);

    return () => clearInterval(typeInterval);
  }, []);

  if (!fontsLoaded) return null;
  
  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/intro.jpg",
        }}
        style={styles.background}
      >
        {/* 👇 GRADIENT ON TOP OF IMAGE */}
        <LinearGradient
          colors={["rgba(0,0,0,0.75)", "rgba(0,0,0,0.95)"]}
          style={styles.gradient}
        />

        {/* 👇 TEXT ABOVE GRADIENT */}
        <View style={styles.intro}>
          <View style={styles.inner}>
            <Text style={styles.brand}>
              {letters.map((char, i) => (
                <AnimatedLetter key={i} char={char} index={i} />
              ))}
            </Text>

            <Text style={styles.description}>{typed}</Text>

            <Animated.View style={{ opacity: loaderOpacity }}>
              <ActivityIndicator
                size="large"
                color="#caa24d"
                style={styles.loader}
              />
            </Animated.View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

function AnimatedLetter({ char, index }: { char: string; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 600,
      delay: index * 120,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.Text
      style={{
        opacity: anim,
        transform: [
          {
            translateY: anim.interpolate({
              inputRange: [0, 1],
              outputRange: [18, 0],
            }),
          },
        ],
        fontFamily: "Sacramento_400Regular",
      }}
    >
      {char === " " ? "\u00A0" : char}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  background: {
    flex: 1,
  },

  gradient: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },

  intro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    zIndex: 2,
  },

  inner: {
    alignItems: "center",
    textAlign: "center",
  },

  brand: {
    fontSize: 60,
    letterSpacing: 4,
    color: "#f4d7a0",
    fontFamily: "Sacramento_400Regular",
  },

  description: {
    marginTop: 25,
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 30,
    minHeight: 70,
    color: "#e7d1b9",
    textAlign: "center",
    fontFamily: "Sacramento_400Regular",
  },

  loader: {
    marginTop: 45,
    width: 55,
    height: 55,
  },
});