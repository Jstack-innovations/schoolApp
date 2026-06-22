import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Easing
} from "react-native";
import SkeletonContent from "react-native-skeleton-content-nonexpo";
import Svg, { Path } from 'react-native-svg';
import { useFonts, Sacramento_400Regular } from '@expo-google-fonts/sacramento';
import AppLoading from 'expo-app-loading';
import SyllabusTicker from "../components/SyllabusTicker"; 
import { Video } from 'expo-av';
import { BlurView } from "expo-blur";
import { ImageBackground } from "react-native";
import { useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import SchoolActionOverlay from "../components/SchoolActionOverlay";
import { Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";
import BehaviourRing from "../components/BehaviourRing";
import HorizontalBar from "../components/HorizontalBar";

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
  const [loading, setLoading] = useState(true);
  const [showOverlay, setShowOverlay] = useState(false);
  const [student, setStudent] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [behaviour, setBehaviour] = useState<any>(null);
  const [performance, setPerformance] = useState<any>(null);
  const [exams, setExams] = useState<any>(null);
  const [articles, setArticles] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
    // 🔥 ACTIVE TAB STATE
  const [activeTab, setActiveTab] = useState("home");
  const [bellCount, setBellCount] = useState(messages.length + articles.length);


  const router = useRouter();

  // 🔥 HEADER SLIDE ANIMATION
  const headerAnim = useRef(new Animated.Value(-120)).current; // starts off-screen
  const bannerAnim = useRef(new Animated.Value(screenWidth)).current; // right side
  const backdropAnim = useRef(new Animated.Value(300)).current; // starts 300px below

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);
  
  useEffect(() => {
  setBellCount(messages.length + articles.length);
}, [messages, articles]);

  // Animate banner
  useEffect(() => {
    Animated.timing(bannerAnim, {
      toValue: 0, // final position
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    Animated.timing(backdropAnim, {
      toValue: 0,           // final position
      duration: 600,        // slide up duration
      useNativeDriver: true,
    }).start();
  }, []);






useEffect(() => {
  async function fetchAnnouncements() {
    try {
      const res = await fetch(
        "https://wealthbridges.online/ANNOUNCEMENT/school_announcement.json"
      );
      const data = await res.json();

      if (data.articles && Array.isArray(data.articles)) {
        setArticles(data.articles); // ✅ set state for Announcements
        console.log("Announcements loaded:", data.articles);
      } else {
        console.log("No articles found in announcement.json", data);
        setArticles([]);
      }
    } catch (err) {
      console.log("Failed to fetch announcements:", err);
      setArticles([]);
    }
  }

  fetchAnnouncements();
}, []);



useEffect(() => {
  async function fetchSchoolNews() {
    try {
      const res = await fetch(
        "https://wealthbridges.online/NEWS/school_news.json"
      );
      const data = await res.json();

      if (data.articles && Array.isArray(data.articles)) {
        setNews(data.articles); // set the news state
        console.log("News loaded:", data.articles);
      } else {
        console.log("No articles found in JSON", data);
        setNews([]);
      }
    } catch (err) {
      console.log("Failed to fetch news:", err);
      setNews([]);
    }
  }

  fetchSchoolNews();
}, []);


  async function fetchDashboard() {
  try {
    const res = await fetch(
      "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php"
    );

    // Read as text first
    const text = await res.text();
    
    // Check if the response is empty
    if (!text) {
      console.log("Empty API response");
      return;
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      console.log("Invalid JSON returned from API:", text);
      return;
    }

    if (!data.success) return console.log("Dashboard error:", data.msg);

    // ✅ Updated field names to match API
    setStudent(data.student);            
    setCourses(data.courses);
    setDeadlines(data.deadlines);
    setMessages(data.messages.items);
    setBehaviour(data.behaviour);
    setPerformance(data.performance);
    setExams(data.exams);
    setLoading(false); // ✅ data loaded

  } catch (err) {
    console.log("Fetch error:", err);
    setLoading(false); // stop loading even on error
  }
}

  // Behaviour stats
  const behaviourStats =
    behaviour?.categories?.map((cat: string, i: number) => ({
      label: cat,
      value: behaviour.scores[i],
    })) || [];

const performanceStats =
  performance?.map((item: any) => ({
    label: item.subject,
    value: item.score != null ? Number(item.score) : 0,
  })) || [];

const completionStats =
  performance?.map((item: any) => ({
    label: item.subject,
    value: item.completion_rate != null ? Number(item.completion_rate) : 0,
  })) || [];
  
  // Fonts
const [fontsLoaded] = useFonts({
  Sacramento_400Regular,
});

if (!fontsLoaded) {
  return null; // safe: now hooks have already been declared
}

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
{[1, 2, 3].map((i) => (
  <SkeletonShimmer
    key={i}
    width="60%"
    height={50}
    borderRadius={25}
    style={{ alignSelf: "flex-end", marginBottom: 10 }} // ✅ pushes it to the right
  />
))}

      {/* Cards */}
      {[1,2,3].map(i => (
        <SkeletonShimmer key={i} width="100%" height={180} borderRadius={15} />
      ))}
    </ScrollView>
  );
}

  return (
    <SafeAreaView style={styles.container}>
        
      {/* ===== FIXED HEADER ===== */}
<Animated.View style={[styles.header, { transform: [{ translateY: headerAnim }] }]}>
  <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
    {/* Logo */}
    <Image
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png" }}
      style={{ width: 70, height: 70 }}
      resizeMode="contain"
    />

    <View style={{ marginLeft: -5 }}>
      <Text style={styles.headerTitle}>Imperial Boosters College</Text>
      <Text style={styles.headerSub}>Student Dashboard</Text>
    </View>

    {/* Spacer */}
    <View style={{ flex: 1 }} />

    {/* Bell */}
    <TouchableOpacity
      style={{ padding: 8 }}
      onPress={() => {
        console.log("Bell clicked!");
        router.push("/messages");
        setBellCount(0);
      }}
    >
      <FontAwesome name="bell" size={22} color="#8B7355" />
      {bellCount > 0 && (
        <View style={styles.bellBadge}>
          <Text style={styles.bellBadgeText}>{bellCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  </View>
</Animated.View>
  

      
{/* ===== PROFILE STRIP ===== */}
<View style={styles.profileStrip}>
  <Video
    source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/course_registration.mp4" }}
    style={StyleSheet.absoluteFill} // fills the container
    resizeMode="cover"
    isLooping
    isMuted
    shouldPlay
  />
  <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.60)' }} />

  {/* LEFT ICONS */}
  <View style={styles.profileLeft}>
    <TouchableOpacity style={styles.iconCircle}>
      <FontAwesome name="search" size={12} color="#111" />
    </TouchableOpacity>

    <TouchableOpacity style={styles.iconCircle}>
      <FontAwesome name="ellipsis-h" size={12} color="#111" />
    </TouchableOpacity>
  </View>

  {/* RIGHT AVATAR + TEXT */}
  <View style={styles.profileRight}>
<Image
  source={{
    uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png",
  }}
  style={styles.avatar} // make sure width & height are set
  resizeMode="cover"     // or "contain", depending on how you want it to display
/>

    <Text style={styles.helloText}>Hello,</Text>
    <Text style={styles.nameText}>{student?.full_name}</Text>
  </View>
</View>

{/* ===== MY CUSTOM SYLLABUS ===== */}
<View style={{ marginTop: 20 }}>
  <Text
    style={{
      fontSize: 35,
      color: "#fff",
      marginBottom: 10,
      fontFamily: "Sacramento_400Regular", // 🎯 Sacramento cursive font
    }}
  >
    My Custom Syllabus
  </Text>

  {/* SyllabusTicker Component */}
  <SyllabusTicker courses={courses} />
</View>

      <View style={{ height: 20 }} />


      {/* ===== SCROLLABLE CONTENT ===== */}
<Animated.View
  style={{
    transform: [{ translateY: backdropAnim }],
    flex: 1,
  }}
>
  <ImageBackground
    source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbg.jpg" }}
    style={{ flex: 1 }}
    resizeMode="cover"
  >
    <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)' }} />
    
    <ScrollView contentContainerStyle={styles.scroll}>
          
                {/* spacing for banner */}
      <View style={{ height: 20 }} />
          
          

  {/* Pure banner */}
<Animated.View
  style={{
    transform: [{ translateX: bannerAnim }],
    marginHorizontal: 0,
    marginVertical: 10,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    overflow: "hidden", // 🔥 important for image clipping
  }}
>
  {/* CARD BACKGROUND IMAGE */}
  <ImageBackground
    source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbanner.jpg" }}
    resizeMode="cover"
    style={{ width: "100%" }}
  >
    {/* DARK OVERLAY FOR IMAGE (optional but recommended) */}
    <View
      style={{
        backgroundColor: "rgba(0,0,0,0.50)",
        paddingHorizontal: 16,
        paddingTop: 30,   // big space for Tests
        paddingBottom: 16,
      }}
    >
      {/* TESTS */}
<View
  style={{
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  }}
>
  {/* LEFT TEXTS */}
  <View style={{ flex: 1, paddingRight: 10 }}>
    <Text
      style={{
        fontSize: 18,
        fontWeight: "700",
        color: "#fff",
        marginBottom: 6,
      }}
    >
      Spatial Aptitude's
    </Text>

    <Text style={{ color: "#e6d8c8", fontSize: 13, marginBottom: 2 }}>
      Visualization, transformation, and analysis of shapes in space
    </Text>

    <Text style={{ color: "#cbbba8", fontSize: 12 }}>
      Build your academic space 
    </Text>
  </View>

  {/* RIGHT ICON */}
  <TouchableOpacity>
    <FontAwesome name="ellipsis-h" size={18} color="#f3eadf" />
  </TouchableOpacity>
</View>

      {/* TRANSPARENT BANNER WITH DARK BACKDROP */}
      <View
        style={{
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        {/* BACKDROP FILTER EFFECT */}
        <View
  style={{
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    padding: 20,
    borderRadius: 14, // keep it soft
    shadowColor: "#6f4a2d",
shadowOpacity: 0.25,
shadowRadius: 6,
elevation: 4,
  }}
>
          <Text style={styles.bannerText}>
            You have • {articles.length} new announcements •{" "}
            {deadlines.length} upcoming deadlines •{" "}
            {messages.length} total messages
          </Text>

          <Text style={styles.itemText}>
            Mode Of Study: {student?.mode}
          </Text>
        </View>
      </View>
    </View>
  </ImageBackground>
</Animated.View>


                {/* spacing for banner */}
      <View style={{ height: 20 }} />


          {/* Student Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Student Details</Text>
            <Text style={styles.itemText}>ID: {student?.student_id}</Text>
            <Text style={styles.itemText}>Email: {student?.email}</Text>
            <Text style={styles.itemText}>Faculty: {student?.faculty}</Text>
            <Text style={styles.itemText}>Level: {student?.level}</Text>
            <Text style={styles.itemText}>Mode Of Study: {student?.mode}</Text>
            <Text style={styles.itemText}>Class: {student?.departmental_id}</Text>
            <Text style={styles.itemText}>DOB: {student?.dob}</Text>
            <Text style={styles.itemText}>Phone: {student?.phone}</Text>
            <Text style={styles.itemText}>Nationality: {student?.nationality}</Text>
          </View>

          {/* Courses */}
<View style={{ marginVertical: 10 }}>
  <Text style={styles.sectionHeaderText}>My Courses</Text>
  {courses.length ? (
    courses.map((c, i) => (
      <View key={i} style={styles.coursePill}>
        <Text style={styles.courseName}>{c.course_name}</Text>
        <Text style={styles.courseText}>{c.course_description}</Text>
        <Text style={styles.courseText}>Credits: {c.course_credits}</Text>
        <Text style={styles.courseText}>Lecturer: {c.lecturer}</Text>
        <Text style={styles.courseText}>Period: {c.period}</Text>
      </View>
    ))
  ) : (
    <Text style={styles.empty}>No courses found</Text>
  )}
</View>

          {/* Academic Performance */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Academic Performance</Text>
            <View style={styles.ringRow}>
              {performanceStats.length ? (
                performanceStats.map((p: any, i: number) => (
                  <BehaviourRing key={i} label={p.label} value={p.value} />
                ))
              ) : (
                <Text style={styles.empty}>No performance data</Text>
              )}
            </View>
          </View>

          {/* Subject Completion Rate */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Subject Completion Rate</Text>
            {completionStats.length ? (
              completionStats.map((s: any, i: number) => (
                <HorizontalBar key={i} label={s.label} value={s.value} />
              ))
            ) : (
              <Text style={styles.empty}>No completion rate data</Text>
            )}
          </View>

          {/* Deadlines */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Upcoming Deadlines</Text>

            <ScrollView
              style={{ height: 250 }}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
            >
              {deadlines.length ? (
                deadlines.map((d, i) => (
                  <View key={i} style={styles.item}>
                    <Text style={styles.itemTitle}>{d.title}</Text>
                    <Text style={styles.itemText}>{d.deadline_date}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.empty}>No deadlines</Text>
              )}
            </ScrollView>
          </View>

          {/* Behaviour Rings */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Behaviour Overview ({student?.session_year})
            </Text>
            <View style={styles.ringRow}>
              {behaviourStats.length ? (
                behaviourStats.map((b: any, i: number) => (
                  <BehaviourRing key={i} label={b.label} value={b.value} />
                ))
              ) : (
                <Text style={styles.empty}>No behaviour data</Text>
              )}
            </View>
            {behaviour?.grade_summary && (
              <Text style={styles.summary}>
                Overall Grade: {behaviour.grade_summary}
              </Text>
            )}
          </View>

          {/* Messages */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Messages</Text>

            <ScrollView
              style={{ height: 300 }}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
            >
              {messages.length ? (
                messages.map((m, i) => (
                  <View key={i} style={styles.item}>
                    <Text style={styles.itemTitle}>{m.sender}</Text>
                    <Text style={styles.itemText}>{m.message}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.empty}>No messages</Text>
              )}
            </ScrollView>
          </View>

          {/* ===== QUICK ACTIONS (NEW) */}
          <View style={styles.quickCard}>
            <View style={styles.quickHeader}>
              <Text style={styles.quickTitle}>Quick Actions</Text>
              <FontAwesome name="bolt" size={20} color="#d6a86a" />
            </View>

            <View style={styles.quickGrid}>
              <TouchableOpacity
                style={styles.quickBox}
                onPress={() => router.push("/courses")}
              >
                <FontAwesome name="pencil" size={20} color="#f3eadf" />
                <Text style={styles.quickText}>Course Registration</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickBox}
                onPress={() => router.push("/performance")}
              >
                <FontAwesome name="file-text-o" size={20} color="#f3eadf" />
                <Text style={styles.quickText}>View Transcript</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickBox}
                onPress={() => router.push("/finance")}
              >
                <FontAwesome name="credit-card" size={20} color="#f3eadf" />
                <Text style={styles.quickText}>Pay Tuition</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickBox}
                onPress={() => router.push("/library")}
              >
                <FontAwesome name="book" size={20} color="#f3eadf" />
                <Text style={styles.quickText}>Library Portal</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Announcements */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Announcements</Text>

            <ScrollView
              style={{ height: 400 }}
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
            >
              {articles.length ? (
                articles.map((a, i) => (
                  <View key={i} style={styles.item}>
                    <Text style={styles.itemTitle}>{a.title}</Text>
                    <Text style={styles.itemText}>{a.description}</Text>
                    <Text
                      style={[styles.itemText, { color: "#888", fontSize: 11, marginTop: 2 }]}
                    >
                      {a.date}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.empty}>No announcements</Text>
              )}
            </ScrollView>
          </View>

          {/* Examination Results */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Examination Results</Text>
            {exams?.length ? (
              <BarChart
                data={{
                  labels: exams.map((s: any) => s.subject),
                  datasets: [
                    {
                      data: exams.map((s: any) => s.score),
                    },
                  ],
                }}
                width={screenWidth - 70}
                height={250}
                fromZero
                chartConfig={{
                  backgroundGradientFrom: "#000",
                  backgroundGradientTo: "#000",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(139,94,60, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(255,255,255, ${opacity})`,
                  fillShadowGradient: "#8B7355",
                  fillShadowGradientOpacity: 1,
                }}
                style={{
                  marginVertical: 10,
                  paddingBottom: 5,
                }}
                showValuesOnTopOfBars
                verticalLabelRotation={50}
              />
            ) : (
              <Text style={styles.empty}>No exam data</Text>
            )}
          </View>

          {/* News */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>News</Text>
            {news.length ? (
              news.map((n: any, i: number) => (
                <View key={i} style={styles.item}>
                  <Text style={styles.itemTitle}>{n.title}</Text>

                  {n.image && (
                    <Image
                      source={{ uri: n.image }}
                      style={{
                        width: "100%",
                        height: 150,
                        borderRadius: 10,
                        marginTop: 5,
                      }}
                      resizeMode="cover"
                    />
                  )}

                  <Text style={styles.itemText}>{n.description}</Text>
                  <Text
                    style={[
                      styles.itemText,
                      { color: "#888", fontSize: 11, marginTop: 2 },
                    ]}
                  >
                    {n.date}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.empty}>No news found</Text>
            )}
          </View>

          {/* spacing for footer */}
          <View style={{ height: 120 }} />
    </ScrollView>
  </ImageBackground>
</Animated.View>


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
    
    // 🔥 Beige shadow glow
      shadowColor: "#F5F5DC", // beige
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.9,
      shadowRadius: 12,

      elevation: 12, // Android shadow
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
  bell: {
    marginLeft: "auto",
  },
  
  bellBadge: {
  position: "absolute",
  top: -6,
  right: -6,
  backgroundColor: "red",
  width: 18,
  height: 18,
  borderRadius: 9,
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
},

bellBadgeText: {
  color: "#fff",
  fontSize: 10,
  fontWeight: "700",
},

  container: { flex: 1, backgroundColor: "#000", },

  scroll: { padding: 20 },

  header: {
    flexDirection: "row",
    gap: 12,
    padding: 15,
    marginTop: 0,
    alignItems: "center",
    backgroundColor: "#000",
  },

  headerText: {
    flex: 1,
  },

  logo: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },
  
  /* ===== PROFILE STRIP ===== */
profileStrip: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginHorizontal: 20,
  marginTop: 0,
  paddingVertical: 14,
  paddingHorizontal: 14,
  borderRadius: 12,
  overflow: "hidden", // important so video respects rounded corners
  backgroundColor: "#000", // fallback if video fails
  position: "relative",
},

/* LEFT ICONS */
profileLeft: {
  flexDirection: "row",
  gap: 12,
},

/* RIGHT AVATAR + TEXT */
profileRight: {
  alignItems: "flex-end",
},

avatar: {
  width: 48,
  height: 48,
  borderRadius: 24,
  marginBottom: 6,
},

helloText: {
  color: "#cbbba8",
  fontSize: 12,
},

nameText: {
  color: "#fff",
  fontSize: 15,
  fontWeight: "700",
},

iconCircle: {
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: "beige",
  justifyContent: "center",
  alignItems: "center",
},

  bannerText: { color: "#fff", marginTop: 5 },

  backdropContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)", //for semi-transparent
    marginTop: -40,                      // leave space for banner
    borderTopLeftRadius: 20,             // optional rounded corners
    borderTopRightRadius: 20,
    paddingTop: 70,                      // spacing inside
  },

  card: {
    backgroundColor: "rgba(0,0,0,0.50)",
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
  },

  cardTitle: {
    color: "beige",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  
  coursePill: {
  backgroundColor: "rgba(0,0,0,0.60)", // dark brown
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderRadius: 25, // pill shape
  marginBottom: 12,
  alignSelf: "flex-end",  // right-aligned
  minWidth: "50%",        // starts from middle
  maxWidth: "90%",        // optional, doesn't overflow
},

sectionHeaderText: {
  fontSize: 22,
  fontWeight: "700",
  color: "beige",
  marginBottom: 12,
  marginLeft: "50%", // start near middle to match pills
},

courseName: {
  color: "#fff",
  fontWeight: "700",
  fontSize: 16,
  marginBottom: 4,
},

courseText: {
  color: "#f3eadf",
  fontSize: 13,
  marginBottom: 2,
},

  ringRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  summary: {
    color: "#8B7355",
    marginTop: 10,
    fontWeight: "700",
    textAlign: "center",
  },

  item: { marginTop: 10 },
  itemTitle: { color: "peru", fontWeight: "700" },
  itemText: { color: "#ccc", marginTop: 3 },

  empty: { color: "#fff", marginTop: 10, opacity: 0.7 },

  /* ===== QUICK ACTIONS ===== */
  quickCard: {
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  quickHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  quickTitle: {
    color: "#f3eadf",
    fontSize: 22,
    fontWeight: "700",
  },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  quickBox: {
    width: "48%",
    backgroundColor: "#000",
    height: 90,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  quickText: {
    color: "beige",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
});