import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
} from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const screenHeight = Dimensions.get("window").height;
const screenWidth = Dimensions.get("window").width;

type Props = {
  onClose: () => void;
};

const MenuSection = ({ title, items, open, onToggle, onItemPress }) => {
  return (
    <View style={styles.section}>
      <TouchableOpacity onPress={onToggle} style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={20}
          color="#fff"
        />
      </TouchableOpacity>

      {open &&
        items.map((item: string, i: number) => (
          <TouchableOpacity
            key={i}
            style={styles.item}
            onPress={() => onItemPress(item)}
          >
            <Text style={styles.itemText}>{item}</Text>
          </TouchableOpacity>
        ))}
    </View>
  );
};

export default function SchoolActionOverlay({ onClose }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const router = useRouter();

  // 🔥 SLIDE ANIMATION
  const slideAnim = useRef(new Animated.Value(screenWidth)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current; // add overlay opacity

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const toggle = (section: string) =>
    setActive(active === section ? null : section);

  const handleItemPress = (item: string) => {
    // Example routes — adjust to your actual paths
    switch (item) {
      case "Profile":
        router.push("/profile");
        break;
      case "Student ID Card":
        router.push("/student-id");
        break;
      case "Change Password":
        router.push("/change-password");
        break;
      case "Security":
        router.push("/security");
        break;

      case "Courses":
        router.push("/../course");
        break;
      case "Assignments":
        router.push("/../course");
        break;
      case "Exams":
        router.push("/../performance");
        break;
      case "Results & Grades":
        router.push("/../performance");
        break;
      case "Class Schedule":
        router.push("/../course");
        break;

      case "Tuution Fees Summary":
        router.push("/../finance");
        break;
      case "Pay Tuition Fees":
        router.push("/../finance");
        break;
      case "Tuition & Payment History":
        router.push("/../finance");
        break;
      case "Scholarships":
        router.push("/scholarships");
        break;

      case "Announcements":
        router.push("/announcements");
        break;
      case "Messages":
        router.push("/../messages");
        break;
      case "Deadlines":
        router.push("/../dashboard");
        break;
      case "Chat Tutors":
        router.push("/../messages");
        break;
      case "News":
        router.push("/../dsshboard");
        break;
      case "Calendars":
        router.push("/../course");
        break;
      case "Help Desk":
        router.push("/help-desk");
        break;

      case "Library":
        router.push("/library");
        break;
      case "Codes & Conducts":
        router.push("/codes-conducts");
        break;
      case "E-Learning":
        router.push("/e-learning");
        break;
      case "Downloads":
        router.push("/downloads");
        break;

      case "Clubs":
        router.push("/clubs");
        break;
      case "Events":
        router.push("/events");
        break;
      case "Student Forum":
        router.push("/forum");
        break;

      default:
        console.log("Clicked:", item);
        break;
    }
    // Close overlay after navigation
    onClose();
  };
  const handleClose = () => {
    // Animate slide AND fade overlay together
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: screenWidth,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
    <BlurView intensity={80} tint="dark" style={styles.overlay}>
      {/* 🔥 WRAPPED IN Animated.View WITH SLIDE */}
      <Animated.View style={{ transform: [{ translateX: slideAnim }] }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* ===== PARENT CARD ===== */}
          <View style={styles.parentCard}>
            {/* ===== EACH SECTION AS MINI CARD ===== */}
            <MenuSection
              title="Account"
              open={active === "account"}
              onToggle={() => toggle("account")}
              items={["Profile", "Student ID Card", "Change Password", "Security"]}
              onItemPress={handleItemPress}
            />

            <MenuSection
              title="Academics"
              open={active === "academics"}
              onToggle={() => toggle("academics")}
              items={[
                "Courses",
                "Assignments",
                "Exams",
                "Results & Grades",
                "Class Schedule",
              ]}
              onItemPress={handleItemPress}
            />

            <MenuSection
              title="Finance"
              open={active === "finance"}
              onToggle={() => toggle("finance")}
              items={[
                "Tuution Fees Summary",
                "Pay Tuition Fees",
                "Tuition & Payment History",
                "Scholarships",
              ]}
              onItemPress={handleItemPress}
            />

            <MenuSection
              title="Communication"
              open={active === "communication"}
              onToggle={() => toggle("communication")}
              items={[
                "Announcements",
                "Messages",
                "Deadlines",
                "Chat Tutors",
                "News",
                "Calendars",
                "Help Desk",
              ]}
              onItemPress={handleItemPress}
            />

            <MenuSection
              title="Resources"
              open={active === "resources"}
              onToggle={() => toggle("resources")}
              items={["Library", "Codes & Conducts", "E-Learning", "Downloads"]}
              onItemPress={handleItemPress}
            />

            <MenuSection
              title="Community"
              open={active === "community"}
              onToggle={() => toggle("community")}
              items={["Clubs", "Events", "Student Forum"]}
              onItemPress={handleItemPress}
            />
          </View>

          {/* CLOSE BUTTON */}
        <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color="#ddd" />
            </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </BlurView>
        </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    paddingTop: 70,
    paddingHorizontal: 20,
    backgroundColor: "rgba(0,0,0,0.6)", // dark overlay behind blur
  },

  // Parent card: very dark brown, transparent
  parentCard: {
    backgroundColor: "rgba(59,36,22,0.65)", // very dark brown, 65% opacity
    borderRadius: 16,
    padding: 15,
    marginHorizontal: 10,
    marginBottom: 20,
  },

  // Section mini cards slightly lighter, semi-transparent too
  section: {
    backgroundColor: "rgba(0,0,0,0.50)", // lighter dark brown, 50% opacity
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    minHeight: 50, // adjust height
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  item: {
    paddingVertical: 8,
    paddingLeft: 10,
  },

  itemText: {
    color: "peru",
    fontSize: 15,
  },

  closeBtn: {
    alignSelf: "center",
    marginTop: 30,
    backgroundColor: "rgba(90,61,39,0.75)", // matches parent card
    padding: 14,
    borderRadius: 30,
  },
});