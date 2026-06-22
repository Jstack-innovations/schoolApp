import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  Image,
} from "react-native";
import { ImageBackground } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const screenWidth = Dimensions.get("window").width;

type Props = {
  onClose: () => void;
};

// MENU DATA
const menuItems = [
  {
    section: "Account",
    items: [
      { name: "Profile", icon: "person-circle" },
      { name: "Student ID Card", icon: "id-card" },
      { name: "Change Password", icon: "key" },
      { name: "Security", icon: "shield-checkmark" },
    ],
  },
  {
    section: "Academics",
    items: [
      { name: "Courses", icon: "book" },
      { name: "Timetables & Class Schedule", icon: "calendar" },
      { name: "Assignments & Exams", icon: "file-tray-full" },
      { name: "Results, Grades & Performances", icon: "stats-chart" },
    ],
  },
  {
    section: "Finance",
    items: [
      { name: "Tuition Fees Summary", icon: "cash" },
      { name: "Pay Tuition Fees", icon: "card" },
      { name: "Tuition & Payment History", icon: "receipt" },
      { name: "Scholarships", icon: "trophy" },
    ],
  },
  {
    section: "Communication",
    items: [
      { name: "Announcements", icon: "megaphone" },
      { name: "Messages", icon: "chatbubbles" },
      { name: "Deadlines", icon: "alarm" },
      { name: "Chat Tutors", icon: "chatbox-ellipses" },
      { name: "News", icon: "newspaper" },
      { name: "Calendars", icon: "calendar" },
      { name: "Help Desk", icon: "help-circle" },
    ],
  },
  {
    section: "Resources",
    items: [
      { name: "Library", icon: "library" },
      { name: "Codes & Conducts", icon: "document-text" },
      { name: "E-Learning", icon: "school" },
      { name: "Downloads", icon: "download" },
    ],
  },
  {
    section: "Community",
    items: [
      { name: "Clubs", icon: "people" },
      { name: "Events", icon: "calendar" },
      { name: "Student Forum", icon: "chatbubbles" },
    ],
  },
];

// ROUTE MAP
const routeMap: Record<string, string> = {
  "Profile": "/profile",
  "Student ID Card": "/id-card",
  "Change Password": "/change-password",
  "Security": "/security",
  "Courses": "/courses",
  "Timetables & Class Schedule": "/timetable",
  "Assignments & Exams": "/courses",
  "Results, Grades & Performances": "/performance",
  "Tuition Fees Summary": "/finance",
  "Pay Tuition Fees": "/finance",
  "Tuition & Payment History": "/finance",
  "Scholarships": "/scholarships",
  "Announcements": "/messages",
  "Messages": "/messages",
  "Deadlines": "/messages",
  "Chat Tutors": "/messages",
  "News": "/messages",
  "Calendars": "/messages",
  "Help Desk": "/help",
  "Library": "/library",
  "Codes & Conducts": "/codes",
  "E-Learning": "/elearning",
  "Downloads": "/downloads",
  "Clubs": "/clubs",
  "Events": "/events",
  "Student Forum": "/forum",
};

// SINGLE SECTION COMPONENT
const MenuSection = ({ title, items, onItemPress }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {items.map((item, i) => (
      <TouchableOpacity
        key={i}
        style={styles.item}
        onPress={() => onItemPress(item.name)}
      >
        <Ionicons
          name={item.icon as any}
          size={22}
          color="beige"
          style={{ marginRight: 12 }}
        />
        <Text style={styles.itemText}>{item.name}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

// MAIN OVERLAY COMPONENT
export default function SchoolActionOverlay({ onClose }: Props) {
  const router = useRouter();
  const slideAnim = useRef(new Animated.Value(screenWidth)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  // HANDLE MENU ITEM PRESS
  const handleItemPress = (itemName: string) => {
    const route = routeMap[itemName];
    if (!route) return; // no route, do nothing

    Animated.parallel([
      Animated.timing(slideAnim, { toValue: screenWidth, duration: 150, useNativeDriver: true }),
      Animated.timing(overlayOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      onClose();
      router.push(route);
    });
  };

  // HANDLE CLOSE
  const handleClose = () => {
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
      <ImageBackground
        source={{
          uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/dashboardbg.jpg",
        }}
        resizeMode="cover"
        style={styles.overlay}
      >
        <View
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: "rgba(0,0,0,0.65)",
          }}
        />

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Image
              source={{
                uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png",
              }}
              style={{ width: 70, height: 70 }}
              resizeMode="contain"
            />
          </View>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerTitle}>Imperial Boosters College</Text>
            <Text style={styles.headerSub}>Student Portal</Text>
          </View>
        </View>

        {/* MENU */}
        <Animated.View style={{ transform: [{ translateX: slideAnim }] }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 200, paddingHorizontal: 20 }}
          >
            <View style={styles.parentCard}>
              {menuItems.map((section, i) => (
                <MenuSection
                  key={i}
                  title={section.section}
                  items={section.items}
                  onItemPress={handleItemPress}
                />
              ))}

              {/* BOTTOM OPTIONS */}
              <View style={styles.bottomCard}>
                <TouchableOpacity style={styles.upgradeBtn}>
                  <Text style={styles.upgradeText}>Upgrade Version 21.03.4</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.settingsBtn}>
                  <Ionicons name="settings" size={24} color="beige" />
                  <Text style={styles.settingsText}>Settings</Text>
                </TouchableOpacity>
                <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 10 }}>
                  <TouchableOpacity
                    style={styles.settingsBtn}
                    onPress={() => router.push("/login")}
                  >
                    <Ionicons name="exit" size={24} color="beige" />
                    <Text style={styles.settingsText}>Sign Out</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* CLOSE BUTTON */}
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color="peru" />
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </ImageBackground>
    </Animated.View>
  );
}

// STYLES
const styles = StyleSheet.create({
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
  header: { flexDirection: "row", alignItems: "center", paddingVertical: 50, paddingHorizontal: 20, backgroundColor: "rgba(0,0,0,0.35)", borderBottomLeftRadius: 16, borderBottomRightRadius: 16, zIndex: 10 },
  logo: { width: 50, height: 50, borderRadius: 12, overflow: "hidden" },
  headerTitle: { color: "beige", fontSize: 20, fontWeight: "700" },
  headerSub: { color: "peru", fontSize: 14, marginTop: 2 },
  parentCard: { marginTop: -150, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 16, padding: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { color: "beige", fontSize: 18, fontWeight: "700", marginBottom: 12 },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: "rgba(0,0,0,0.5)", marginBottom: 10 },
  itemText: { color: "peru", fontSize: 16 },
  closeBtn: { alignSelf: "center", marginTop: 30, backgroundColor: "rgba(90,61,39,0.75)", padding: 14, borderRadius: 30 },
  bottomCard: { marginTop: 30, paddingTop: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.1)" },
  upgradeBtn: { padding: 12, backgroundColor: "rgba(90,61,39,0.75)", borderRadius: 12, marginBottom: 12 },
  upgradeText: { color: "beige", fontWeight: "600", textAlign: "center" },
  settingsBtn: { flexDirection: "row", alignItems: "center", padding: 10 },
  settingsText: { color: "beige", fontSize: 16, marginLeft: 10 },
});