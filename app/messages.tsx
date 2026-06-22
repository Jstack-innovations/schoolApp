import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  Image,
  Easing,
} from "react-native";
import SkeletonContent from "react-native-skeleton-content-nonexpo";
import Svg, { Path } from 'react-native-svg';
import { WebView } from "react-native-webview";
import { useRouter } from "expo-router";
import SchoolActionOverlay from "../components/SchoolActionOverlay";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const screenHeight = Dimensions.get("window").height;
const screenWidth = Dimensions.get("window").width;

const SkeletonShimmer = ({ width, height, borderRadius = 8, style }) => {
  const pixelWidth =
    typeof width === "string" && width.endsWith("%")
      ? (parseFloat(width) / 100) * screenWidth
      : width; // convert % to px

  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-pixelWidth, pixelWidth],
  });

  return (
    <View
      style={{
        width: pixelWidth,
        height,
        borderRadius,
        backgroundColor: "#333",
        overflow: "hidden",
        marginBottom: 10,
        ...style,
      }}
    >
      <Animated.View
        style={{
          flex: 1,
          transform: [{ translateX }],
        }}
      >
       <LinearGradient
  colors={["transparent", "rgba(150,150,150,0.5)", "transparent"]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  style={{ flex: 1, width: "100%" }}
/>
      </Animated.View>
    </View>
  );
};


export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("home");
  const [showOverlay, setShowOverlay] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<null | string>(null);
  const overlayAnim = useRef(new Animated.Value(screenHeight)).current;
  const [isAnimating, setIsAnimating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [tutorMessages, setTutorMessages] = useState<any[]>([]);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(-120)).current;
  const tickerAnim = useRef(new Animated.Value(0)).current;
  

  // ===== FETCH FUNCTIONS =====
  const fetchDashboardData = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
        { credentials: "include" }
      );
      const data = await res.json();
      if (data.success) {
        setStudent(data.student);
        setMessages(data.messages.items || []);
        setTutorMessages(data.tutor_messages?.items || []);
        setDeadlines(data.deadlines || []);
        setLoading(false);
      } else console.log("Dashboard API failed:", data.msg);
    } catch (err) {
      console.log("Error fetching dashboard:", err);
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/ANNOUNCEMENT/school_announcement.json"
      );
      const data = await res.json();
      setAnnouncements(Array.isArray(data.articles) ? data.articles : []);
    } catch (err) {
      console.log("Error fetching announcements:", err);
    }
  };

  const fetchSchoolNews = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/NEWS/school_news.json"
      );
      const data = await res.json();
      setNews(Array.isArray(data.articles) ? data.articles : []);
    } catch (err) {
      console.log("Error fetching news:", err);
    }
  };

  // ===== INITIAL ANIMATION & FETCH =====
  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();

    fetchDashboardData();
    fetchAnnouncements();
    fetchSchoolNews();
  }, [refreshKey]);
  
  useEffect(() => {
  if (!announcements.length) return;

  const totalWidth = announcements.length * screenWidth;

  tickerAnim.setValue(0);

  Animated.loop(
    Animated.timing(tickerAnim, {
      toValue: -totalWidth,
      duration: 20000, // speed (lower = faster)
      useNativeDriver: true,
    })
  ).start();
}, [announcements]);

  // ===== OVERLAY HANDLERS =====
  const showOverlayFunc = (type: string) => {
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
  
  if (loading) {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: "#000" }}>
      {/* Header */}
      <SkeletonShimmer width={120} height={20} /> 
      <SkeletonShimmer width={50} height={50} borderRadius={25} />

      {/* Profile Strip */}
      <SkeletonShimmer width="100%" height={80} borderRadius={12} />

      {/* Banners */}
      <SkeletonShimmer width="100%" height={150} borderRadius={18} />

{/* Course Pills */}
{[1, 2, 3, 4, 5].map((i) => (
  <SkeletonShimmer
    key={i}
    width="70%"
    height={70}
    borderRadius={40}
    style={{ alignSelf: "flex-end", marginBottom: 10 }} // ✅ pushes it to the right
  />
))}

      {/* Cards */}
      {[1, 2].map(i => (
        <SkeletonShimmer key={i} width="100%" height={180} borderRadius={15} />
      ))}
    </ScrollView>
  );
}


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
    <Text style={styles.headerSub}>Student Messages</Text>
  </View>
</View>
        <TouchableOpacity style={styles.bell}>
          <FontAwesome name="bell" size={22} color="#8B7355" />
        </TouchableOpacity>
      </Animated.View>
      
      {/* NEWS TICKER */}
<View style={styles.tickerContainer}>
  <Animated.View
    style={[
      styles.tickerContent,
      { transform: [{ translateX: tickerAnim }] },
    ]}
  >
    {announcements.concat(announcements).map((a, i) => (
      <View key={i} style={styles.tickerItem}>
     <Text
  style={styles.tickerText}
  numberOfLines={1}
  ellipsizeMode="clip"
>
  🔔 {a.title} • {a.description}
</Text>
      </View>
    ))}
  </Animated.View>
</View>


      <ScrollView contentContainerStyle={styles.scroll}>
        
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Deadlines</Text>

{deadlines.length ? (
  deadlines.map((d, i) => (
    <View key={i} style={styles.card}>
      <Text style={styles.cardTitle}>{d.title}</Text>
      <Text style={styles.cardText}>{d.deadline_date}</Text>
    </View>
  ))
) : (
  <Text style={{ color: "#888" }}>No deadlines</Text>
)}
        
<Text style={styles.sectionTitle}>Announcements</Text>

{announcements.length ? (
  announcements.map((a, i) => (
    <View key={i} style={styles.card}>
      <Text style={styles.cardTitle}>{a.title}</Text>
      <Text style={styles.cardText}>{a.description}</Text>
      <Text style={styles.cardDate}>{a.date}</Text>
    </View>
  ))
) : (
  <Text style={{ color: "#888" }}>No announcements</Text>
)}

            {/* BUTTONS */}
        <View style={styles.buttonContainer}>
          { [
  { key: "tutorMessages", label: "Tutor Messages", icon: "users" },
  { key: "chatTutors", label: "Chat Tutors", icon: "book" },
].map((btn) => (
            <TouchableOpacity key={btn.key} style={styles.button} onPress={() => showOverlayFunc(btn.key)}>
              <FontAwesome name={btn.icon} size={22} color="#000" />
              <Text style={styles.buttonText}>{btn.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        
        <Text style={styles.sectionTitle}>Messages</Text>

{messages.length ? (
  messages.map((m, i) => (
    <View key={i} style={styles.card}>
      <Text style={styles.cardTitle}>{m.sender}</Text>
      <Text style={styles.cardText}>{m.message}</Text>
      {m.date && <Text style={styles.cardDate}>{m.date}</Text>}
    </View>
  ))
) : (
  <Text style={{ color: "#888" }}>No messages</Text>
)}

<Text style={styles.sectionTitle}>School News</Text>

{news.length ? (
  news.map((n, i) => (
    <View key={i} style={styles.card}>
      <Text style={styles.cardTitle}>{n.title}</Text>
      {n.image && (
        <Image source={{ uri: n.image }} style={styles.newsImage} />
      )}
      <Text style={styles.cardText}>{n.description}</Text>
      <Text style={styles.cardDate}>{n.date}</Text>
    </View>
  ))
) : (
  <Text style={{ color: "#888" }}>No news found</Text>
)}



      </ScrollView>
      
    

      {/* OVERLAY */}
      {activeOverlay && (
        <Animated.View
          style={[styles.overlayContainer, { transform: [{ translateY: overlayAnim }] }]}
          pointerEvents={isAnimating ? "none" : "auto"}
        >
          <View style={styles.overlayHeader}>
            <Text style={styles.overlayTitle}>{activeOverlay.charAt(0).toUpperCase() + activeOverlay.slice(1)}</Text>
            <TouchableOpacity onPress={hideOverlay}>
              <FontAwesome name="close" size={30} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.overlayContent}>

            {/* Tutor Messages */}
         {activeOverlay === "tutorMessages" && (
  <View style={{ height: screenHeight * 0.75 }}>
    <WebView
      source={{
        uri: "https://wealthbridges.online/ACCOUNT/app_student_messages.php",
      }}
      startInLoadingState
      javaScriptEnabled
      domStorageEnabled
    />
  </View>
)}

            {/* Chat Tutors */}
         {activeOverlay === "chatTutors" && (
  <View style={{ height: screenHeight * 0.75 }}>
    <WebView
      source={{
        uri: "https://wealthbridges.online/ACCOUNT/app_instructor.php",
      }}
      startInLoadingState
      javaScriptEnabled
      domStorageEnabled
    />
  </View>
)}
          </ScrollView>
        </Animated.View>
      )}
      
      
      {/* MINI CURVED FOOTER */}
<View
  style={{
    position: "absolute",
    bottom: -10,
    alignSelf: "center",
  }}
>
<Svg width={180} height={100} viewBox="0 0 160 80">
  <Path
    d="M0 80 
       Q40 80 60 40 
       Q80 5 100 40 
       Q120 80 160 80 
       L160 80 
       L0 80 Z"
    fill="rgba(0,0,0,0.70)"
  />
</Svg>

<TouchableOpacity
  style={{
    position: "absolute",
    top: 20,
    alignSelf: "center",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.70)",
    justifyContent: "center",
    alignItems: "center",
  }}
  onPress={() => {
            setActiveTab("profile");
            setShowOverlay(true);
          }}
>
        <FontAwesome name="th-large" size={24} color="beige" />
      </TouchableOpacity>
    </View>

      {showOverlay && (
        <SchoolActionOverlay
          onClose={() => setShowOverlay(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  scroll: { padding: 20 },
    actionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 60,
    paddingTop: 50,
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
  header: { flexDirection: "row", gap: 12, padding: 15, marginTop: -10, alignItems: "center", },
  headerText: { flex: 1 },
  logo: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },
  bell: { marginLeft: "auto" },
  tickerContainer: {
  height: 50,
  backgroundColor: "beige",
  borderRadius: 10,
  overflow: "hidden",
  justifyContent: "center",
  marginBottom: 20,
},

tickerContent: {
  flexDirection: "row",
  alignItems: "center",
},

tickerItem: {
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: 40,
},

tickerText: {
  color: "#000",
  fontWeight: "700",
  whiteSpace: "nowrap", // ❌ REMOVE if you added this (not supported in RN)
},
  sectionTitle: {
  color: "peru",
  fontSize: 16,
  fontWeight: "900",
  marginTop: 30,
  marginBottom: 15,
},
  buttonContainer: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 30,
  marginBottom: 30,
},
  button: {
  width: "48%",
  backgroundColor: "beige",
  padding: 15,
  borderRadius: 15,
  alignItems: "center",
},
  buttonText: { color: "#000", marginTop: 10, fontWeight: "700", textAlign: "center" },
  overlayContainer: { position: "absolute", left: 0, right: 0, height: screenHeight * 0.9, backgroundColor: "rgba(0,0,0,0.85)", borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 999, elevation: 50 },
  overlayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#444" },
  overlayTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  overlayContent: { padding: 20 },
  card: { backgroundColor: "#1a1a1a", padding: 15, borderRadius: 12, marginBottom: 15 },
  cardTitle: { color: "#f3eadf", fontWeight: "700", fontSize: 16 },
  cardText: { color: "#fff", marginTop: 5 },
  cardDate: { color: "#888", fontSize: 12, marginTop: 3 },
  newsImage: { width: "100%", height: 150, borderRadius: 10, marginTop: 5 },
});
