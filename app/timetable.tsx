import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  ScrollView,
  Dimensions,
  Easing,
} from "react-native";
import SkeletonContent from "react-native-skeleton-content-nonexpo";
import { LinearGradient } from "expo-linear-gradient"; // or "react-native-linear-gradient"
import { Image } from "react-native"; 
import { FontAwesome } from "@expo/vector-icons";  
import { useNavigation } from "@react-navigation/native"; // ✅ Add navigation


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



export default function ClassSchedule() {
  const navigation = useNavigation(); // ✅ navigation instance

  const today = new Date();

  const getWeek = (date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);

    let days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const weekDays = useMemo(() => getWeek(today), []);
  const [selectedDate, setSelectedDate] = useState(
    today.toISOString().split("T")[0]
  );
  const [weeklySchedule, setWeeklySchedule] = useState({});
const [loading, setLoading] = useState(true);
const [student, setStudent] = useState(null);


const selectedDayName = new Date(selectedDate).toLocaleDateString(
  "en-US",
  { weekday: "long" }
);


// Define this at the top of your component, before return:
const cardColors = [
  "#6f4a2d", // dark brown
  "#8B7355", // warm brown
  "#cbbba8", // muted beige
  "#5a4a3f", // slate brown
  "#a58c7c", // soft brown
  "#3e3e3e", // dark gray
];


useEffect(() => {
  fetchStudentAndTimetable();
}, []);

const fetchStudentAndTimetable = async () => {
  try {
    const res = await fetch(
      "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
      {
        method: "GET",
        credentials: "include", // ✅ VERY IMPORTANT (PHP session)
      }
    );

    const data = await res.json();

    if (!data.student) {
      console.log("No logged in student");
      return;
    }

    setStudent(data.student);

    // Now fetch timetable using logged-in student
    fetchTimetable(data.student);

  } catch (err) {
    console.log("Error loading student:", err);
  }
};



const pulseAnim = useRef(new Animated.Value(1)).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.4,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ])
  ).start();
}, []);
  

  // ✅ Header animation
  const headerAnim = useRef(new Animated.Value(-120)).current;
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);
  

const fetchTimetable = async (studentData) => {
  if (!studentData) {
    console.log("No student data, skipping timetable fetch");
    return;
  }

  try {
    const response = await fetch(
      `https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/timetable.php?faculty=${encodeURIComponent(
        studentData.faculty
      )}&departmental_id=${encodeURIComponent(
        studentData.departmental_id
      )}`,
      { credentials: "include" }
    );

    const data = await response.json();

    if (data.schedule) {
      setWeeklySchedule(data.schedule);
    }

    setLoading(false);
  } catch (error) {
    console.log("Error fetching timetable:", error);
    setLoading(false);
  }
};


const getClassStatus = (start, end, classDayName) => {
  const now = new Date();
  const todayName = now.toLocaleDateString("en-US", { weekday: "long" });

  if (classDayName !== todayName) {
    // ❌ Past day or future day
    const selectedDayIndex = weekDays.findIndex(
      (d) => d.toLocaleDateString("en-US", { weekday: "long" }) === classDayName
    );
    const todayIndex = weekDays.findIndex(
      (d) => d.toLocaleDateString("en-US", { weekday: "long" }) === todayName
    );

    if (selectedDayIndex < todayIndex) return "ended";      // Past day → red
    return "upcoming";                                     // Future day → peru
  }

  // ✅ Today → check time
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  const startTime = new Date();
  startTime.setHours(sh, sm, 0, 0);

  const endTime = new Date();
  endTime.setHours(eh, em, 0, 0);

  if (now >= startTime && now <= endTime) return "ongoing"; // Green pulse
  if (now > endTime) return "ended";                        // Red
  return "upcoming";                                        // Peru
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
        <TouchableOpacity
          style={styles.iconCircle}
          onPress={() => navigation.goBack()} // ✅ fixed back action
        >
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
      <Animated.View
        style={[styles.header, { transform: [{ translateY: headerAnim }] }]}
      >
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
    <Text style={styles.headerSub}>Student Timetables</Text>
  </View>
</View>
        <TouchableOpacity style={styles.bell}>
          <FontAwesome name="bell" size={22} color="#8B7355" />
        </TouchableOpacity>
      </Animated.View>

      {/* DARK CALENDAR CARD */}
      <View style={styles.calendarCard}>
        <View style={styles.monthRow}>
          <Text style={styles.monthText}>
            {today.toLocaleString("default", { month: "long", year: "numeric" })}
          </Text>

          <View style={styles.plusCircle}>
            <Text style={styles.plusText}>+</Text>
          </View>
        </View>

        <View style={styles.weekRow}>
          {weekDays.map((day, index) => {
            const dateString = day.toISOString().split("T")[0];
            const isSelected = selectedDate === dateString;

            return (
              <TouchableOpacity
                key={index}
                onPress={() => setSelectedDate(dateString)}
                style={styles.dayContainer}
              >
                <Text style={styles.dayLabel}>
                  {day.toLocaleDateString("en-US", { weekday: "short" })}
                </Text>

                <View
                  style={[styles.dayCircle, isSelected && styles.selectedCircle]}
                >
                  <Text style={[styles.dayNumber, isSelected && styles.selectedText]}>
                    {day.getDate()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* TIMELINE */}
<FlatList
  data={weeklySchedule[selectedDayName] || []}
  keyExtractor={(item, index) => index.toString()}
  contentContainerStyle={{ paddingBottom: 40 }}
  renderItem={({ item, index }) => {
    const status = getClassStatus(
      item.start_time,
      item.end_time,
      selectedDayName
    );

    const statusConfig = {
      ongoing: { color: "#00ff00", text: "ONGOING", animate: true },
      ended: { color: "#ff3333", text: "ENDED", animate: false },
      upcoming: { color: "peru", text: "YET TO START", animate: false },
    };

    const current = statusConfig[status];

    // Pick a color from the palette
    const cardColor = cardColors[index % cardColors.length];

    return (
      <View style={styles.timelineRow}>
        <View style={styles.timeColumn}>
          <Text style={styles.timeText}>
            {item.start_time} - {item.end_time}
          </Text>

          <View style={{ marginTop: 6, alignItems: "center" }}>
            {current.animate ? (
              <Animated.View
                style={[
                  styles.statusDot,
                  { backgroundColor: current.color, transform: [{ scale: pulseAnim }] },
                ]}
              />
            ) : (
              <View style={[styles.statusDot, { backgroundColor: current.color }]} />
            )}

            <Text style={[styles.statusText, { color: current.color }]}>
              {current.text}
            </Text>
          </View>
        </View>

        <View style={[styles.classCard, { backgroundColor: cardColor }]}>
          <Text style={styles.cardTitle}>{item.course_name}</Text>

          <View style={styles.cardStats}>
            <View>
              <Text style={styles.statLabel}>Room</Text>
              <Text style={styles.statValue}>{item.room}</Text>
            </View>

            <View>
              <Text style={styles.statLabel}>Lecturer</Text>
              <Text style={styles.statValue}>{item.lecturer}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }}
/>

{/* UI Design Principle Card */}
<View style={styles.uiCard}>
  {/* Tags */}
  <View style={styles.tagsRow}>
    <View style={[styles.tag, { backgroundColor: "#1c1c1c" }]}>
      <Text style={[styles.tagText, { color: "#cbbba8" }]}>Web Development</Text>
    </View>
    <View style={[styles.tag, { backgroundColor: "#1c1c1c" }]}>
      <Text style={[styles.tagText, { color: "#cbbba8" }]}>Popular</Text>
    </View>
  </View>

  {/* Main content */}
  <View style={styles.cardContent}>
    <View style={{ flex: 1 }}>
      <Text style={[styles.cardTitleText, { color: "#f3eadf" }]}>
        Web Development Principle
      </Text>
      <Text style={[styles.cardSubtitle, { color: "#cbbba8" }]}>See Details</Text>
    </View>
    <View style={[styles.imagePlaceholder, { backgroundColor: "#" }]}>
      {/* Replace with <Image> if you have a source */}
<View style={styles.imagePlaceholder}>
  <Image
    source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/coursesfooter.png" }} // replace with your URL or local file
    style={{ width: 150, height: 220, borderRadius: 12 }}
    resizeMode="cover"
  />
</View>
    </View>
  </View>

  {/* Footer */}
  <View style={styles.cardFooter}>
    <TouchableOpacity style={styles.footerButton}>
      <FontAwesome name="thumbs-up" size={16} color="peru" />
      <Text style={[styles.footerText, { color: "peru" }]}>Popular Class</Text>
    </TouchableOpacity>
    <TouchableOpacity style={styles.footerButton}>
      <FontAwesome name="arrow-right" size={14} color="#f3eadf" />
    </TouchableOpacity>
    <TouchableOpacity style={styles.footerButton}>
      <FontAwesome name="search" size={14} color="#f3eadf" />
    </TouchableOpacity>
  </View>
</View>

    </SafeAreaView>
  );
}

// 🔹 Styles remain exactly the same
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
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
  header: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 5,
    alignItems: "center",
    backgroundColor: "#000",
  },
  headerText: { flex: 1 },
  logo: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },
  bell: { marginLeft: "auto" },
  calendarCard: { backgroundColor: "#111", borderRadius: 28, padding: 20, margin: 20 },
  monthRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  monthText: { fontSize: 20, fontWeight: "600", color: "#fff" },
  plusCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#1c1c1c", alignItems: "center", justifyContent: "center" },
  plusText: { fontSize: 18, color: "#fff" },
  weekRow: { flexDirection: "row", justifyContent: "space-between" },
  dayContainer: { alignItems: "center" },
  dayLabel: { fontSize: 12, color: "#777", marginBottom: 8 },
  dayCircle: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  selectedCircle: { backgroundColor: "#fff" },
  dayNumber: { fontSize: 14, fontWeight: "600", color: "#fff" },
  selectedText: { color: "#000" },
  timelineRow: { flexDirection: "row", paddingHorizontal: 20, marginTop: 25 },
  timeColumn: { width: 60 },
  timeText: { fontSize: 14, color: "#888" },
  classCard: { flex: 1, borderRadius: 24, padding: 20 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#000" },
  cardStats: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  statLabel: { fontSize: 12, color: "#333" },
  statValue: { fontSize: 20, fontWeight: "700", color: "#000" },
  statusDot: {
  width: 12,
  height: 12,
  borderRadius: 6,
  marginBottom: 4,
},

statusText: {
  fontSize: 10,
  fontWeight: "700",
},
uiCard: {
  backgroundColor: "#5a4a3f", // dark background
  borderRadius: 20,
  margin: 20,
  padding: 16,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 4,
  elevation: 5,
},
tagsRow: {
  flexDirection: "row",
  gap: 8,
  marginBottom: 12,
},
tag: {
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 12,
},
tagText: {
  fontSize: 10,
  fontWeight: "600",
},
cardContent: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},
cardTitleText: { fontSize: 16, fontWeight: "700" },
cardSubtitle: { fontSize: 12 },
imagePlaceholder: {
  width: 150,
  height: 70,
  borderRadius: 12,
  justifyContent: "center",
  alignItems: "center",
},
cardFooter: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 12,
},
footerButton: {
  flexDirection: "row",
  alignItems: "center",
  gap: 4,
},
footerText: { fontSize: 12, fontWeight: "600" },
});