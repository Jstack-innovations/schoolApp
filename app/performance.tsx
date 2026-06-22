import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  ScrollView,
  ImageBackground,
  Easing,
  Image,
} from "react-native";
import SkeletonContent from "react-native-skeleton-content-nonexpo";
import Svg, { Path } from 'react-native-svg';
import { BarChart } from "react-native-chart-kit";
import BehaviourRing from "../components/BehaviourRing";
import HorizontalBar from "../components/HorizontalBar";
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
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("home");
  const [showOverlay, setShowOverlay] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<null | string>(null);
  const overlayAnim = useRef(new Animated.Value(screenHeight)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  const [student, setStudent] = useState<any>(null);
  const [performance, setPerformance] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [behaviours, setBehaviours] = useState<any>({});
  const [refreshKey, setRefreshKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(-120)).current;
  const bannerScrollRef = useRef<ScrollView>(null);
const [currentIndex, setCurrentIndex] = useState(0);

const bannerImages = [
  "https://jstack-sigma.vercel.app/imperialbc/react-native-app/performance1.jpg",
  "https://jstack-sigma.vercel.app/imperialbc/react-native-app/performance2.jpg",
  "https://jstack-sigma.vercel.app/imperialbc/react-native-app/performance3.jpg",
];

const dotAnim = useRef(new Animated.Value(0)).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(dotAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(dotAnim, {
        toValue: 2,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(dotAnim, {
        toValue: 3,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(dotAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ])
  ).start();
}, []);
  
  // Fetch data
  const fetchDashboardData = async () => {
    try {
      const res = await fetch(
        "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
        { credentials: "include" }
      );
      const data = await res.json();

      if (data.success) {
  setStudent(data.student);
  setPerformance(data.performance || []);
  setExams(data.exams || []);
  setBehaviours(data.behaviour || {});

  setLoading(false); // ✅ stop the shimmer
}
    } catch (err) {
      console.log("Error fetching dashboard:", err);
    }
  };

  const performanceStats =
    performance.map((item: any) => ({
      label: item.subject,
      value: Number(item.score) || 0,
    })) || [];

  const completionStats =
    performance.map((item: any) => ({
      label: item.subject,
      value: Number(item.completion_rate) || 0,
    })) || [];

  const behaviourStats =
    behaviours?.categories?.map((cat, i) => ({
      label: cat,
      value: behaviours.scores[i],
    })) || [];

  // Initial animation
  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();

    fetchDashboardData();
  }, [refreshKey]);
  
  useEffect(() => {
  const interval = setInterval(() => {
    const nextIndex = (currentIndex + 1) % bannerImages.length;
    bannerScrollRef.current?.scrollTo({
      x: nextIndex * screenWidth * 0.9,
      animated: true,
    });
    setCurrentIndex(nextIndex);
  }, 4000);

  return () => clearInterval(interval);
}, [currentIndex]);

  // Overlay handlers
  const showOverlayFunc = (type: string) => {
  if (activeOverlay === type) return;
  setActiveOverlay(type);
  setIsAnimating(true);
  Animated.timing(overlayAnim, {
    toValue: 1,
    duration: 400,
    useNativeDriver: true,
  }).start(() => setIsAnimating(false));
};

const hideOverlay = () => {
  setIsAnimating(true);
  Animated.timing(overlayAnim, {
    toValue: 0,
    duration: 300,
    useNativeDriver: true,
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
      {[1, 2, 3].map((i) => (
        <SkeletonShimmer
          key={i}
          width="60%"
          height={50}
          borderRadius={25}
          style={{ alignSelf: "flex-end", marginBottom: 10 }}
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
      
   
      {/* BUTTONS */}
      <ScrollView contentContainerStyle={styles.scroll}>
        
           {/* Banner Image Section */}
<View style={styles.bannerWrapper}>
  <ScrollView
    ref={bannerScrollRef}
    horizontal
    pagingEnabled
    showsHorizontalScrollIndicator={false}
    onMomentumScrollEnd={(event) => {
      const slide = Math.round(
        event.nativeEvent.contentOffset.x / (screenWidth * 0.9)
      );
      setCurrentIndex(slide);
    }}
  >
    {bannerImages.map((image, index) => (
      <View
        key={index}
        style={{ width: screenWidth * 0.9, marginRight: 10 }}
      >
        <ImageBackground
          source={{ uri: image }}
          style={styles.bannerImage}
          imageStyle={{ borderRadius: 18 }}
        >
          <View style={styles.bannerOverlay}>
            <Text style={styles.bannerMainText}>
              Empowering Students For Excellence
            </Text>
            <Text style={styles.bannerSubText}>
              Track performance, exams and behaviour seamlessly
            </Text>
          </View>
        </ImageBackground>
      </View>
    ))}
  </ScrollView>
</View>


        {/* PERFORMANCE – show on main page */}
        {performanceStats.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Academic Performance</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {performanceStats.map((p, i) => (
                <BehaviourRing key={i} label={p.label} value={p.value} />
              ))}
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Course Completion Rate</Text>
            {completionStats.map((c, i) => (
              <HorizontalBar key={i} label={c.label} value={c.value} />
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Behaviourial (DATA)</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {behaviourStats.map((b, i) => (
                <BehaviourRing key={i} label={b.label} value={b.value} />
              ))}
            </View>
          </>
        )}
        
        {/* Featured Course Section */}
<View style={styles.featureWrapper}>
  <View style={styles.featureCard}>

    {/* LEFT CONTENT */}
    <View style={styles.featureLeft}>
      <View style={styles.tagRow}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Batch GDM</Text>
        </View>

        <View style={[styles.tag, { marginLeft: 8 }]}>
          <Text style={styles.tagText}>Popular</Text>
        </View>
      </View>

      <Text style={styles.featureTitle}>
        Top Analytics
      </Text>

      <Text style={styles.featureLink}>
        See Performers
      </Text>
    </View>

    {/* RIGHT IMAGE */}
    <ImageBackground
      source={{
        uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/coursesfooter.png",
      }}
      style={styles.featureImage}
      imageStyle={{ borderRadius: 20 }}
    />
  </View>

  {/* Bottom Action Row */}
  <View style={styles.featureBottomRow}>
    <TouchableOpacity style={styles.popularButton}>
      <FontAwesome name="thumbs-up" size={18} color="#6f4a2d" />
      <Text style={styles.popularText}>Creative sketching</Text>
    </TouchableOpacity>

    <View style={styles.iconGroup}>
      <TouchableOpacity style={styles.roundIcon}>
        <FontAwesome name="arrow-up" size={16} color="#6f4a2d" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.roundIcon}>
        <FontAwesome name="search" size={16} color="#6f4a2d" />
      </TouchableOpacity>
    </View>
  </View>
</View>
        
        
                <View style={styles.transcriptWrapper}>
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={() => showOverlayFunc("transcript")}
  >
    <LinearGradient
      colors={["#6f4a2d", "#2b1a10"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.transcriptButton}
    >
      <View style={styles.transcriptLeft}>
        <FontAwesome name="file-text" size={20} color="#fff" />
        <Text style={styles.transcriptText}>View Transcript</Text>
      </View>

<View style={{ flexDirection: "row", marginLeft: 10 }}>
  {[0, 1, 2].map((i) => {
    const translateX = dotAnim.interpolate({
      inputRange: [0, 1, 2, 3],
      outputRange: [0, 6 * i, 6 * i, 0],
      extrapolate: "clamp",
    });

    const opacity = dotAnim.interpolate({
      inputRange: [i, i + 0.5, i + 1],
      outputRange: [0.3, 1, 0.3],
      extrapolate: "clamp",
    });

    return (
      <Animated.View
        key={i}
        style={{
          transform: [{ translateX }],
          opacity,
          marginLeft: 4,
        }}
      >
        <FontAwesome
          name="arrow-right"
          size={16}
          color="#fff"
          style={{
            textShadowColor: "#ddd",
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 8,
          }}
        />
      </Animated.View>
    );
  })}
</View>

    </LinearGradient>
  </TouchableOpacity>
</View>
        

        {/* EXAMS – show on main page */}
        {exams.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Exams (STATS)</Text>
            <BarChart
              data={{
                labels: exams.map((e: any) => e.subject),
                datasets: [{ data: exams.map((e: any) => Number(e.score)) }],
              }}
              width={screenWidth - 40}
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
              style={{ marginVertical: 10, borderRadius: 15 }}
              showValuesOnTopOfBars
              verticalLabelRotation={50}
            />
          </>
        )}
      </ScrollView>



      {/* Transcript Overlay */}
  {activeOverlay && (
  <Animated.View
    style={[
      styles.overlayContainer,
      {
        transform: [
          {
            translateY: overlayAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [screenHeight, screenHeight * 0.2], // slide up
            }),
          },
        ],
        opacity: overlayAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 1],
        }),
      },
    ]}
    pointerEvents={isAnimating ? "none" : "auto"}
  >
    <View style={styles.overlayHeader}>
      <Text style={styles.overlayTitle}>Transcript</Text>
      <TouchableOpacity onPress={hideOverlay}>
        <FontAwesome name="close" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
    <ScrollView contentContainerStyle={styles.overlayContent}>
      <View style={{ height: screenHeight * 0.75 }}>
        <WebView
          source={{ uri: "https://wealthbridges.online/ACCOUNT/app_transcript.php" }}
          startInLoadingState
          javaScriptEnabled
          domStorageEnabled
        />
      </View>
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
  bannerWrapper: {
  marginTop: 10,
  marginBottom: 20,
  alignItems: "center",
},

bannerImage: {
  height: 170,
  width: "100%",
  justifyContent: "flex-end",
},

bannerOverlay: {
  backgroundColor: "rgba(0,0,0,0.45)",
  padding: 20,
  borderRadius: 18,
},

bannerMainText: {
  color: "#fff",
  fontSize: 18,
  fontWeight: "700",
},

bannerSubText: {
  color: "#e0e0e0",
  marginTop: 6,
  fontSize: 13,
},

featureWrapper: {
  marginTop: 20,
  marginBottom: 30,
},

featureCard: {
  backgroundColor: "#111",
  borderRadius: 20,
  padding: 50,
  //overflow: "hidden",
  position: "relative",   // IMPORTANT
},

featureLeft: {
  flex: 1,
},

tagRow: {
  flexDirection: "row",
  marginBottom: 10,
},

tag: {
  backgroundColor: "#2b1a10",
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 20,
},

tagText: {
  fontSize: 10,
  color: "#d6a86a",
  fontWeight: "600",
},

featureTitle: {
  fontSize: 20,
  fontWeight: "800",
  color: "#fff",
},

featureLink: {
  marginTop: 6,
  color: "#cbbba8",
  fontSize: 12,
},

featureImage: {
  position: "absolute",   // removes it from layout
  right: -20,             // push outside if needed
  bottom: -10,
  width: 200,             // increase freely
  height: 270,
  borderRadius: 20,
},

featureBottomRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 15,
},

popularButton: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#2b1a10",
  paddingVertical: 10,
  paddingHorizontal: 15,
  borderRadius: 25,
},

popularText: {
  marginLeft: 8,
  color: "#d6a86a",
  fontWeight: "600",
},

iconGroup: {
  flexDirection: "row",
},

roundIcon: {
  width: 45,
  height: 45,
  borderRadius: 25,
  backgroundColor: "#2b1a10",
  justifyContent: "center",
  alignItems: "center",
  marginLeft: 10,
},
  transcriptWrapper: {
  marginTop: 25,
  marginBottom: 10,
},

transcriptButton: {
  paddingVertical: 16,
  paddingHorizontal: 20,
  borderRadius: 20,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  elevation: 6,
},

transcriptLeft: {
  flexDirection: "row",
  alignItems: "center",
},

transcriptText: {
  marginLeft: 10,
  color: "#fff",
  fontWeight: "700",
  fontSize: 14,
},
dotContainer: {
  flexDirection: "row",
  alignItems: "center",
},

dot: {
  width: 6,
  height: 6,
  borderRadius: 3,
  backgroundColor: "#fff",
  marginLeft: 6,

  // glow shimmer
  shadowColor: "#d6a86a",
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.9,
  shadowRadius: 6,
  elevation: 6,
},
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "700", marginBottom: 10 },
  overlayContainer: { position: "absolute", left: 0, right: 0, height: screenHeight * 0.9, backgroundColor: "rgba(0,0,0,0.85)", borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 999, elevation: 50 },
  overlayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#444" },
  overlayTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  overlayContent: { padding: 20 },
});