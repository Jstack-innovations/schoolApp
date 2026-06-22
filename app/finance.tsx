import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { ImageBackground } from "react-native";
import { WebView } from "react-native-webview";
import { useRouter } from "expo-router";
import SchoolActionOverlay from "../components/SchoolActionOverlay";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";

const screenHeight = Dimensions.get("window").height;
const screenWidth = Dimensions.get("window").width;

export default function Dashboard() {
  const router = useRouter();
  const [showOverlay, setShowOverlay] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<null | string>(null);
  const overlayAnim = useRef(new Animated.Value(screenHeight)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  const [student, setStudent] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(-120)).current;

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
        { credentials: "include" }
      );
      const data = await res.json();
      if (data.success) setStudent(data.student);
    } catch (err) {
      console.log("Error fetching dashboard:", err);
    }
  };

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();
    fetchDashboardData();
  }, [refreshKey]);

  const arrowAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(arrowAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(arrowAnim, { toValue: 2, duration: 600, useNativeDriver: true }),
        Animated.timing(arrowAnim, { toValue: 3, duration: 600, useNativeDriver: true }),
        Animated.timing(arrowAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const showOverlayFunc = (type: string) => {
    if (type === "autopay") {
      Alert.alert(
        "Autopay Not Enrolled",
        "Your account hasn't been enrolled on autopayment. Please visit the school admins or help desk for assistance.",
        [{ text: "OK" }]
      );
      return;
    }
    if (isAnimating) return;
    setActiveOverlay(type);
    overlayAnim.setValue(screenHeight);
    setIsAnimating(true);
    Animated.timing(overlayAnim, { toValue: screenHeight * 0.2, duration: 400, useNativeDriver: false })
      .start(() => setIsAnimating(false));
  };

  const hideOverlay = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    Animated.timing(overlayAnim, { toValue: screenHeight, duration: 300, useNativeDriver: false })
      .start(() => {
        setActiveOverlay(null);
        setIsAnimating(false);
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      
                  {/* ACTION BAR */}
      <View style={styles.actionBar}>
        {/* Back Button */}
       <TouchableOpacity style={styles.iconCircle} onPress={() => router.back()}>
    <FontAwesome name="arrow-left" size={18} color="#f3eadf" />
  </TouchableOpacity>

        <View style={styles.rightActions}>
          {/* Share */}
          <TouchableOpacity style={[styles.iconCircle, { marginRight: 12 }]}>
            <FontAwesome name="share-alt" size={16} color="#f3eadf" />
          </TouchableOpacity>

          {/* More */}
          <TouchableOpacity style={styles.iconCircle}>
            <FontAwesome name="ellipsis-v" size={16} color="#f3eadf" />
          </TouchableOpacity>
        </View>
      </View>
      
      {/* HEADER */}
      <Animated.View style={[styles.header, { transform: [{ translateY: headerAnim }] }]}>
       {/* HEADER */}
<View style={styles.header}>
  <View style={styles.logo}>
    <Image
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png" }}
      style={{ width: 70, height: 70 }} // adjust size as needed
      resizeMode="contain"
    />
  </View>
  <View>
    <Text style={styles.headerTitle}>Imperial Boosters College</Text>
    <Text style={styles.headerSub}>Student Performances</Text>
  </View>
</View>
        <TouchableOpacity style={styles.bell}>
          <FontAwesome name="bell" size={22} color="#8B7355" />
        </TouchableOpacity>
      </Animated.View>

      {/* BACKGROUND + DARK OVERLAY */}
      <ImageBackground
        source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbg.jpg" }}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.darkOverlay}>

          {/* SCROLLABLE BUTTONS */}
          <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.buttonContainer}>
              {[
                { key: "statements", label: "Statements", icon: "list" },
                { key: "receipt", label: "Receipt", icon: "money" },
                { key: "autopay", label: "Autopay", icon: "credit-card" },
              ].map((btn) => (
                <View key={btn.key} style={{ marginBottom: 15 }}>
                  <TouchableOpacity activeOpacity={0.85} onPress={() => showOverlayFunc(btn.key)}>
                    <View style={[styles.gradientButton, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
                      <View style={styles.gradientLeft}>
                        <FontAwesome name={btn.icon} size={20} color="#f3eadf" />
                        <Text style={styles.gradientText}>{btn.label}</Text>
                      </View>
                      <View style={{ flexDirection: "row" }}>
                        {[0, 1, 2].map((i) => {
                          const translateX = arrowAnim.interpolate({
                            inputRange: [0, 1, 2, 3],
                            outputRange: [0, 6 * i, 6 * i, 0],
                            extrapolate: "clamp",
                          });
                          const opacity = arrowAnim.interpolate({
                            inputRange: [i, i + 0.5, i + 1],
                            outputRange: [0.3, 1, 0.3],
                            extrapolate: "clamp",
                          });
                          return (
                            <Animated.View
                              key={i}
                              style={{ transform: [{ translateX }], opacity, marginLeft: 4 }}
                            >
                              <FontAwesome
                                name="arrow-right"
                                size={16}
                                color="#f3eadf"
                                style={{ textShadowColor: "#d6a86a", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 }}
                              />
                            </Animated.View>
                          );
                        })}
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
          

          {/* WEBVIEW - SEPARATE, SCROLLABLE */}
       <View
  style={{
    height: 500,          // fixed height
    marginTop: 0,        // space from buttons
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#1a1a1a",
  }}
>
  <WebView
    source={{ uri: "https://wealthbridges.online/ACCOUNT/app_invoice.php" }}
    style={{ flex: 1 }} // let it fill only this container
    javaScriptEnabled
    domStorageEnabled
  />
</View>

        </View>
      </ImageBackground>

      {showOverlay && <SchoolActionOverlay onClose={() => setShowOverlay(false)} />}

      {/* OVERLAY */}
      {activeOverlay && (
        <Animated.View
          style={[styles.overlayContainer, { transform: [{ translateY: overlayAnim }] }]}
          pointerEvents={isAnimating ? "none" : "auto"}
        >
          <View style={styles.overlayHeader}>
            <Text style={styles.overlayTitle}>
              {activeOverlay.charAt(0).toUpperCase() + activeOverlay.slice(1)}
            </Text>
            <TouchableOpacity onPress={hideOverlay}>
              <FontAwesome name="close" size={30} color="#fff" />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.overlayContent}>
            {activeOverlay === "statements" && (
              <WebView
                source={{ uri: "https://wealthbridges.online/ACCOUNT/app_download_statement.php" }}
                style={{ height: screenHeight * 0.75 }}
                javaScriptEnabled
                domStorageEnabled
              />
            )}
            {activeOverlay === "receipt" && (
              <WebView
                source={{ uri: "https://wealthbridges.online/ACCOUNT/receipt.php" }}
                style={{ height: screenHeight * 0.75 }}
                javaScriptEnabled
                domStorageEnabled
              />
            )}
          </ScrollView>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000"},
  background: { flex: 1 },
  darkOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)" },
  scroll: { padding: 20 },
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 60,
    paddingTop: 20,
    paddingBottom: 5,
  },
  rightActions: { flexDirection: "row", alignItems: "center" },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
  },
  header: { flexDirection: "row", gap: 12, padding: 10, marginTop: -10, alignItems: "center", },
  headerText: { flex: 1 },
  logo: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },
  bell: { marginLeft: "auto" },
  buttonContainer: { flexDirection: "column", marginTop: 20 },
  gradientButton: { width: "100%", paddingVertical: 18, paddingHorizontal: 20, borderRadius: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  gradientLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  gradientText: { color: "#f3eadf", fontWeight: "700", fontSize: 15 },
  overlayContainer: { position: "absolute", left: 0, right: 0, height: screenHeight * 0.9, backgroundColor: "rgba(0,0,0,0.85)", borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 999, elevation: 50 },
  overlayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#444" },
  overlayTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  overlayContent: { padding: 20 },
});