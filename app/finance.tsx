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
} from "react-native";
import { WebView } from "react-native-webview";
import { useRouter } from "expo-router";
import SchoolActionOverlay from "../components/SchoolActionOverlay";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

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
  const bannerAnim = useRef(new Animated.Value(screenWidth)).current;

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
        { credentials: "include" }
      );
      const data = await res.json();

      if (data.success) {
        setStudent(data.student);
      }
    } catch (err) {
      console.log("Error fetching dashboard:", err);
    }
  };

  // ===== INITIAL ANIMATION & FETCH =====
  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();
    Animated.timing(bannerAnim, { toValue: 0, duration: 600, useNativeDriver: true }).start();
    fetchDashboardData();
  }, [refreshKey]);

  // ===== OVERLAY HANDLERS =====
  const showOverlayFunc = (type: string) => {
    if (type === "autopay") {
      Alert.alert(
        "Autopay Not Enrolled",
        "Your account hasn't been enrolled on autopayment. Please visit the school admins or help desk for assistance.",
        [{ text: "OK", style: "default" }]
      );
      return;
    }
    if (isAnimating) return;
    setActiveOverlay(type);
    overlayAnim.setValue(screenHeight);
    setIsAnimating(true);
    Animated.timing(overlayAnim, {
      toValue: screenHeight * 0.2,
      duration: 400,
      useNativeDriver: false,
    }).start(() => setIsAnimating(false));
  };

  const hideOverlay = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    Animated.timing(overlayAnim, {
      toValue: screenHeight,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      setActiveOverlay(null);
      setIsAnimating(false);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <Animated.View style={[styles.header, { transform: [{ translateY: headerAnim }] }]}>
        <View style={styles.logo}>
          <Text style={{ fontWeight: "800", color: "#fff" }}>IBC</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Imperial Boosters College</Text>
          <Text style={styles.headerSub}>Student Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.bell}>
          <FontAwesome name="bell" size={22} color="#8B7355" />
        </TouchableOpacity>
      </Animated.View>

      {/* BANNER */}
      {student && (
        <Animated.View
          style={{ transform: [{ translateX: bannerAnim }], marginHorizontal: 20, marginTop: 20 }}
        >
          <LinearGradient colors={["#6f4a2d", "#2b1a10"]} style={styles.bannerBox}>
            <Text style={styles.bannerTitle}>Finance Board – {student.full_name}</Text>
            <Text style={styles.bannerText}>ID: {student.student_id}</Text>
            <Text style={styles.bannerText}>Class: {student.departmental_id}</Text>
            <Text style={styles.bannerText}>Faculty: {student.faculty}</Text>
            <Text style={styles.bannerText}>Access your finances, active invoices, statements&reciepts, autopayments & help desks</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* BUTTONS */}
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.buttonContainer}>
          {[
            { key: "invoice", label: "Invoice", icon: "file" },
            { key: "statements", label: "Statements", icon: "list" },
            { key: "receipt", label: "Receipt", icon: "money" },
            { key: "autopay", label: "Autopay", icon: "credit-card" },
          ].map((btn) => (
            <TouchableOpacity
              key={btn.key}
              style={styles.button}
              onPress={() => showOverlayFunc(btn.key)}
            >
              <FontAwesome name={btn.icon} size={22} color="#fff" />
              <Text style={styles.buttonText}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View style={styles.islandFooter}>
        <TouchableOpacity style={styles.iconWrap} onPress={() => router.push("/dashboard")}>
          <FontAwesome name="home" size={18} color="#d1d1d1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconWrap} onPress={() => setRefreshKey(prev => prev + 1)}>
          <FontAwesome name="refresh" size={18} color="#d1d1d1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconWrap} onPress={() => setShowOverlay(true)}>
          <FontAwesome name="user" size={18} color="#d1d1d1" />
        </TouchableOpacity>
      </View>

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
            {/* OVERLAY CONTENT */}
            {activeOverlay === "invoice" && (
              <WebView
                source={{ uri: "https://wealthbridges.online/ACCOUNT/app_invoice.php" }}
                style={{ height: screenHeight * 0.75 }}
                javaScriptEnabled
                domStorageEnabled
              />
            )}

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
  container: { flex: 1, backgroundColor: "#000" },
  scroll: { padding: 20 },
  header: { flexDirection: "row", gap: 12, padding: 25, marginTop: 30, alignItems: "center", backgroundColor: "#000" },
  headerText: { flex: 1 },
  logo: { width: 42, height: 42, borderRadius: 21, backgroundColor: "#6f4a2d", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },
  bell: { marginLeft: "auto" },
  bannerBox: { padding: 20, borderRadius: 15, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  bannerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  bannerText: { color: "#fff", marginTop: 5 },
  buttonContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 20, justifyContent: "space-between" },
  button: { width: "48%", backgroundColor: "#4b2e1f", paddingVertical: 12, borderRadius: 15, alignItems: "center", marginBottom: 15 },
  buttonText: { color: "#fff", marginTop: 10, fontWeight: "700", textAlign: "center" },
  islandFooter: { position: "absolute", bottom: 25, alignSelf: "center", width: screenWidth - 150, height: 55, backgroundColor: "#2b1a10", borderRadius: 35, flexDirection: "row", justifyContent: "space-around", alignItems: "center", elevation: 20 },
  iconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  overlayContainer: { position: "absolute", left: 0, right: 0, height: screenHeight * 0.9, backgroundColor: "rgba(0,0,0,0.85)", borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 999, elevation: 50 },
  overlayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#444" },
  overlayTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  overlayContent: { padding: 20 },
});
