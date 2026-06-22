import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Animated,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

// ✅ Replace this with your PHP API URL
const API_URL = "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/loginapi.php";

export default function Login() {
  const router = useRouter();

  const images = [
    "https://jstack-sigma.vercel.app/imperialbc/react-native-app/intro.jpg",
    "https://jstack-sigma.vercel.app/imperialbc/react-native-app/intro2.jpg",
    "https://jstack-sigma.vercel.app/imperialbc/react-native-app/intro3.jpg",
  ];

  const [bgImageIndex, setBgImageIndex] = useState(0);
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<"id" | "login">("id");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [alert, setAlert] = useState({ show: false, msg: "" });
  const [foundStudent, setFoundStudent] = useState<any>(null);

  const fade = useRef(new Animated.Value(0)).current;
  const detailsFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setBgImageIndex((p) => (p + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // ✅ POST helper to PHP API
  async function postApi(data: Record<string, string>) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString(),
    });
    if (!res.ok) throw new Error("Network error");
    return res.json();
  }

  async function checkStudent() {
    if (!studentId.trim()) {
      setAlert({ show: true, msg: "Enter a valid Student ID" });
      return;
    }

    setLoading(true);
    try {
      const res = await postApi({ type: "checkStudent", studentId: studentId.trim() });
      setLoading(false);

      if (res.exists) {
        setFoundStudent(res.student);
        setStage("login");

        Animated.timing(detailsFade, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      } else {
        setAlert({ show: true, msg: "Student not found." });
      }
    } catch {
      setLoading(false);
      setAlert({ show: true, msg: "Network error. Try again." });
    }
  }

  async function loginUser() {
    if (!password.trim()) {
      setAlert({ show: true, msg: "Enter your password" });
      return;
    }

    setLoading(true);
    try {
      const res = await postApi({
        type: "login",
        studentId: studentId.trim(),
        password: password,
      });
      setLoading(false);

      if (res.success) {
        await AsyncStorage.setItem("student", JSON.stringify(foundStudent));
        router.replace("/dashboard");
      } else {
        setAlert({ show: true, msg: res.msg });
      }
    } catch {
      setLoading(false);
      setAlert({ show: true, msg: "Network error. Try again." });
    }
  }

  return (
    <View style={{ flex: 1 }}>
      {/* BACKGROUND IMAGE */}
      <ImageBackground
        source={{ uri: images[bgImageIndex] }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* GRADIENT (BEHIND CONTENT) */}
      <LinearGradient
        colors={["rgba(0,0,0,0.45)", "rgba(0,0,0,85)"]}
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      />

      {/* CONTENT */}
      <View style={{ flex: 1 }}>
{/* HEADER */}
<View style={styles.header}>
  <View style={styles.logo}>
    <Image
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/ibc-logo.png" }}
      style={{ width: 100, height: 100 }} // adjust size as needed
      resizeMode="contain"
    />
  </View>
  <View>
    <Text style={styles.headerTitle}>Imperial Boosters College</Text>
    <Text style={styles.headerSub}>Student Portal</Text>
  </View>
</View>

        {/* FORM */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Animated.View style={[styles.bottomContainer, { opacity: fade }]}>
                <Text style={styles.title}>
                  Welcome to Imperial Boosters College
                </Text>
                <Text style={styles.desc}>
                  Secure access to your academic records, enrollment status,
                  results, and official school communications.
                </Text>

                {stage === "id" && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Student ID"
                      placeholderTextColor="#cbbba8"
                      value={studentId}
                      onChangeText={setStudentId}
                    />
                    <TouchableOpacity
                      style={styles.button}
                      onPress={checkStudent}
                    >
                      <Text style={styles.btnText}>Proceed</Text>
                    </TouchableOpacity>
                  </>
                )}

                {stage === "login" && foundStudent && (
                  <Animated.View
                    style={{
                      opacity: detailsFade,
                      transform: [
                        {
                          translateY: detailsFade.interpolate({
                            inputRange: [0, 1],
                            outputRange: [12, 0],
                          }),
                        },
                      ],
                    }}
                  >
                    <View style={styles.detailsBox}>
                      <Text style={styles.detailsTitle}>
                        Student Record Found
                      </Text>

                      <Text style={styles.detailsText}>
                        <Text style={styles.detailsLabel}>ID: </Text>
                        {foundStudent.student_id}
                      </Text>

                      <Text style={styles.detailsText}>
                        <Text style={styles.detailsLabel}>Name: </Text>
                        {foundStudent.full_name}
                      </Text>

                      <Text style={styles.detailsText}>
                        <Text style={styles.detailsLabel}>Email: </Text>
                        {foundStudent.email}
                      </Text>

                      <Text style={styles.detailsText}>
                        <Text style={styles.detailsLabel}>Faculty: </Text>
                        {foundStudent.faculty}
                      </Text>
                    </View>

                    <View style={styles.passWrap}>
                      <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#cbbba8"
                        secureTextEntry={!showPass}
                        value={password}
                        onChangeText={setPassword}
                      />
                      <TouchableOpacity
                        style={styles.eye}
                        onPress={() => setShowPass(!showPass)}
                      >
                        <Feather
                          name={showPass ? "eye-off" : "eye"}
                          size={18}
                          color="#d6a86a"
                        />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={styles.button}
                      onPress={loginUser}
                    >
                      <Text style={styles.btnText}>Login</Text>
                    </TouchableOpacity>

                    {/* 👇 Set password link */}
                    <TouchableOpacity
                      style={{ marginTop: 14, alignSelf: "center" }}
                      onPress={() => alert("Set password page")}
                    >
                      <Text style={styles.setPasswordText}>
                        Don’t have an account? <Text style={{ color: "#d6a86a" }}>Set password</Text>
                      </Text>
                    </TouchableOpacity>
                  </Animated.View>
                )}
              </Animated.View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </View>

      {/* MODALS */}
      <Modal visible={loading} transparent>
        <View style={styles.modal}>
          <ActivityIndicator size="large" color="#d6a86a" />
        </View>
      </Modal>

      <Modal visible={alert.show} transparent animationType="fade">
        <View style={styles.alertWrap}>
          <View style={styles.alertBox}>
            <Text style={styles.alertMsg}>{alert.msg}</Text>
            <TouchableOpacity
              style={styles.alertBtn}
              onPress={() => setAlert({ show: false, msg: "" })}
            >
              <Text style={{ fontWeight: "700", color: "#111" }}>Okay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    gap: 12,
    padding: 25,
    marginTop: 30,
    alignItems: "center",
  },
  logo: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },
  headerSub: { fontSize: 11, color: "#cbbba8" },

  scroll: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingBottom: 30,
  },

  bottomContainer: {
    padding: 22,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#f3eadf",
    textAlign: "center",
    marginBottom: 10,
  },
  desc: {
    fontSize: 14,
    color: "#cbbba8",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "rgba(255,255,255,.12)",
    borderRadius: 999,
    padding: 14,
    paddingHorizontal: 18,
    color: "#f3eadf",
    borderWidth: 1,
    borderColor: "rgba(255,238,215,.2)",
    marginBottom: 12,
  },
  passWrap: { position: "relative" },
  eye: { position: "absolute", right: 16, top: 16 },

  button: {
    backgroundColor: "beige",
    padding: 14,
    borderRadius: 999,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { fontWeight: "900", color: "#000" },

  detailsBox: {
    backgroundColor: "rgba(255,255,255,.08)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  detailsTitle: {
    color: "#d6a86a",
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  detailsText: { color: "#cbbba8", textAlign: "center", marginBottom: 4 },
  detailsLabel: { color: "#f3eadf", fontWeight: "700" },

  setPasswordText: {
    color: "#cbbba8",
    fontSize: 13,
    fontWeight: "600",
  },

  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  alertWrap: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  alertBox: {
    width: "85%",
    padding: 26,
    borderRadius: 22,
    backgroundColor: "#2b1a13",
  },
  alertMsg: { color: "#cbbba8", marginBottom: 18 },
  alertBtn: {
    backgroundColor: "#d6a86a",
    padding: 12,
    borderRadius: 999,
    alignItems: "center",
  },
});