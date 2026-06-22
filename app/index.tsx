import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
} from "react-native";
import { useRouter } from "expo-router";
import { useFonts, Sacramento_400Regular } from '@expo-google-fonts/sacramento';

const { width } = Dimensions.get("window");

export default function LandingIntroScreen() {
  const router = useRouter();

  // Animation refs
  const avatarOpacity = useRef(new Animated.Value(0)).current;
  const avatarScale = useRef(new Animated.Value(1)).current;
  const avatarTranslateX = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateX = useRef(new Animated.Value(-80)).current;
  const spinnerAnim = useRef(new Animated.Value(0)).current;

  // State
  const [typedText, setTypedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);

  // Load font
  const [fontsLoaded] = useFonts({ Sacramento_400Regular });

  // Rotate interpolation for spinner
  const rotate = spinnerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Main effect (animations + typewriter)
  useEffect(() => {
    if (!fontsLoaded) return; // wait for fonts before animating

    // Avatar fade in
    Animated.timing(avatarOpacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.parallel([
            Animated.timing(avatarScale, {
              toValue: 0.65,
              duration: 500,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.timing(avatarTranslateX, {
              toValue: -width * 0.18,
              duration: 500,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(textOpacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(textTranslateX, {
              toValue: 0,
              duration: 500,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          // Show spinner
          setShowSpinner(true);
          Animated.loop(
            Animated.timing(spinnerAnim, {
              toValue: 1,
              duration: 1000,
              easing: Easing.linear,
              useNativeDriver: true,
            })
          ).start();

          // Typewriter
          const fullText = "Home of Excellent Academics";
          let i = 0;
          const interval = setInterval(() => {
            setTypedText(fullText.slice(0, i + 1));
            i++;
            if (i === fullText.length) {
              clearInterval(interval);
              setShowCursor(true);
              setTimeout(() => router.push("/intro"), 2500);
            }
          }, 100);
        });
      }, 400);
    });

    // Cursor blink
    const blinkInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(blinkInterval);
  }, [fontsLoaded]); // ✅ dependency ensures effect runs after font loads

  if (!fontsLoaded) return null; // wait for font to load

  return (
    <ImageBackground
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbg.jpg" }}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Dark overlay */}
      <View style={styles.overlay} />

      {/* Main content */}
      <View style={styles.content}>
        <View style={styles.row}>
          <Animated.View
            style={[
              styles.avatarContainer,
              {
                opacity: avatarOpacity,
                transform: [
                  { scale: avatarScale },
                  { translateX: avatarTranslateX },
                ],
              },
            ]}
          >
            <Image
              source={{
                uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png",
              }}
              style={styles.avatar}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: textOpacity,
                transform: [{ translateX: textTranslateX }],
              },
            ]}
          >
            <Text style={styles.titleTop}>|| Imperial Boosters</Text>
            <Text style={styles.titleBottom}>College</Text>
          </Animated.View>
        </View>

        {showSpinner && (
          <Animated.View style={[styles.spinner, { transform: [{ rotate }] }]}>
            {[...Array(12)].map((_, i) => (
              <View
                key={i}
                style={[
                  styles.spinnerSegment,
                  { transform: [{ rotate: `${i * 30}deg` }, { translateY: -15 }] },
                ]}
              />
            ))}
          </Animated.View>
        )}

        <View style={styles.bottomTextContainer}>
          <Text style={styles.typewriterText}>
            {typedText}
            {showCursor && <Text style={styles.cursor}>█</Text>}
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  content: { flex: 1, justifyContent: "center", alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  avatarContainer: { justifyContent: "center", alignItems: "center" },
  avatar: { width: 200, height: 200 },
  textContainer: { marginLeft: -80 },
  titleTop: { fontSize: 24, fontWeight: "900", color: "#f3eadf" },
  titleBottom: { fontSize: 20, fontWeight: "700", color: "beige", marginTop: 2 },
  bottomTextContainer: { position: "absolute", bottom: 60, alignItems: "center", justifyContent: "center" },
  typewriterText: {
    color: "#f3eadf",
    fontSize: 28,
    fontFamily: "Sacramento_400Regular",
    fontWeight: "400",
  },
  cursor: { color: "#f3eadf", fontSize: 22, fontWeight: "900" },
  spinner: { position: "absolute", top: "60%", marginTop: 30, width: 50, height: 50, justifyContent: "center", alignItems: "center" },
  spinnerSegment: { position: "absolute", width: 6, height: 15, borderRadius: 3, backgroundColor: "beige" },
});