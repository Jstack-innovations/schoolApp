import React, { useEffect, useState, useRef } from "react"; 
import {  
  View,  
  Text,  
  ScrollView,  
  StyleSheet,  
  Dimensions,  
  TouchableOpacity,  
  Animated,  
  Image,  // 👈 ADD THIS
  Easing,
} from "react-native";  
import SkeletonContent from "react-native-skeleton-content-nonexpo";
import { ImageBackground } from "react-native";
import { useFonts, Sacramento_400Regular } from '@expo-google-fonts/sacramento';
import SyllabusTicker from "../components/SyllabusTicker"; 
import { WebView } from 'react-native-webview';
import { Linking } from "react-native";  
import Modal from "react-native-modal";  
import { SafeAreaView } from "react-native-safe-area-context";  
import { LinearGradient } from "expo-linear-gradient";  
import { FontAwesome } from "@expo/vector-icons";  
import { useRouter } from "expo-router";  
import SchoolActionOverlay from "../components/SchoolActionOverlay";  
  
const screenWidth = Dimensions.get("window").width;  
const screenHeight = Dimensions.get("window").height;  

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
  
export default function Courses() {  
  const router = useRouter();
  // ===== CONSTANTS =====  
  const SCHOOL_PORTAL_URL = "https://wealthbridges.online";  

// ===== STATE =====  
// Remove all TypeScript annotations
const [loading, setLoading] = useState(true);
const [refreshKey, setRefreshKey] = useState(0);
const [showLimitModal, setShowLimitModal] = useState(false);
const [activeCourseId, setActiveCourseId] = useState(null);
const [remainingSeconds, setRemainingSeconds] = useState(null);
const timerRef = useRef(null);
const [answers, setAnswers] = useState({});
const [lockedQuestions, setLockedQuestions] = useState({});
const [assignments, setAssignments] = useState([]);
const [currentAssignment, setCurrentAssignment] = useState(null);
const [questions, setQuestions] = useState([]);
const [student, setStudent] = useState(null);
const [courses, setCourses] = useState([]);
const [registrationCourses, setRegistrationCourses] = useState([]);
const [showAssignmentsOverlay, setShowAssignmentsOverlay] = useState(false);
const [showFooter, setShowFooter] = useState(true);
const assignmentsOverlayAnim = useRef(new Animated.Value(screenHeight)).current;
  const [showOverlay, setShowOverlay] = useState(false);  
  
  const [showRegistrationOverlay, setShowRegistrationOverlay] = useState(false); 
  const [showMaterialsOverlay, setShowMaterialsOverlay] = useState(false);
const [showAcademicPlanningOverlay, setShowAcademicPlanningOverlay] = useState(false);
const materialsOverlayAnim = useRef(new Animated.Value(screenHeight)).current;
const academicPlanningOverlayAnim = useRef(new Animated.Value(screenHeight)).current;
  const overlayAnim = useRef(new Animated.Value(screenHeight)).current;  
  const registrationOverlayAnim = useRef(new Animated.Value(screenHeight)).current;  
  const [isAnimating, setIsAnimating] = useState(false);
  
  
  
  async function fetchAssignment(studentId, assignmentId) {
  try {
    const res = await fetch(
      `https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/get_assignment.php?student_id=${studentId}&assignment_id=${assignmentId}`
    );

    const data = await res.json();

    if (!data.assignment) {
      console.log("No assignment returned");
      setCurrentAssignment(null);
      setQuestions([]);
      return;
    }

    // ✅ SET STATE (THIS IS WHAT MAKES OVERLAY NOT BLANK)
    setCurrentAssignment(data.assignment);
    setQuestions(data.questions || []);
    setRemainingSeconds(data.assignment.remaining_seconds);

    // restore saved answers + locks
    const answersObj = {};
    const lockedObj = {};

    (data.questions || []).forEach(q => {
      if (q.selected_option) answersObj[q.question_id] = q.selected_option;
      if (q.locked === 1 || q.locked === "1") lockedObj[q.question_id] = true;
    });

    setAnswers(answersObj);
    setLockedQuestions(lockedObj);

  } catch (err) {
    console.log("Error fetching assignment:", err);
  }
}

  
const handleAssignmentsClick = async () => {
  if (!student) return;

  try {
    // 1️⃣ fetch assignments
    const res = await fetch(
      `https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/get_student_assignments.php?departmental_id=${student.departmental_id}&faculty=${encodeURIComponent(student.faculty)}`
    );
    const data = await res.json();

    if (!data.success || data.assignments.length === 0) {
      alert("No assignment available for your course yet");
      return;
    }

    const assignmentId = data.assignments[0].assignment_id;
    await fetchAssignment(student.student_id, assignmentId);

    // 2️⃣ show overlay WITH ANIMATION
    setShowAssignmentsOverlay(true);
    assignmentsOverlayAnim.setValue(screenHeight); // start offscreen
    Animated.timing(assignmentsOverlayAnim, {
      toValue: screenHeight * 0.2, // top of the screen
      duration: 400,
      useNativeDriver: false,
    }).start();
  } catch (err) {
    console.log("Assignment load error:", err);
  }
};

const hideAssignmentsOverlay = () => {
  Animated.timing(assignmentsOverlayAnim, {
    toValue: screenHeight, // move offscreen
    duration: 300,
    useNativeDriver: false,
  }).start(() => setShowAssignmentsOverlay(false));
};




  const headerAnim = useRef(new Animated.Value(-120)).current;  
  const footerAnim = useRef(new Animated.Value(0)).current;
  
  async function fetchRegistrationCourses() {
  try {
    const res = await fetch("https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/allcourses.php", {
      credentials: "include", // if your backend uses PHP sessions
    });

    const data = await res.json();

    if (!data.success) {
      console.log("Registration courses API failed");
      return;
    }

    setRegistrationCourses(data.courses || []);
  } catch (err) {
    console.log("Error fetching registration courses:", err);
  }
}


  async function fetchStudentAndCourses() {
  try {
    const res = await fetch(
      "https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/dashboardapi.php",
      {
        credentials: "include", // IMPORTANT for PHP session
      }
    );

    const data = await res.json();
    console.log("Dashboard API:", data);

    if (!data.success) {
      console.log("API failed");
      return;
    }

    // ✅ STUDENT
    setStudent(data.student);

    // ✅ SELECTED COURSES (FROM PHP API)
    setCourses(data.courses || []);

  } catch (err) {
    console.log("Fetch dashboard error:", err);
  } finally {
    // ✅ STOP LOADING no matter what
    setLoading(false);
  }
}


useEffect(() => {  
    // Animate header, banner, backdrop  
    Animated.timing(headerAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start();  
    fetchStudentAndCourses();  
    fetchRegistrationCourses();  
  }, [refreshKey]);  
  
  
  

/* ===========================  
   ANSWER SELECTION HANDLER  
   =========================== */  
const handleAnswerSelect = async (questionId: number, option: string) => {  
  if (!student || !currentAssignment) {  
    console.log("Student or assignment not loaded yet!");  
    return;  
  }  
  
  // already locked → do nothing  
  if (lockedQuestions[questionId]) return;  
  
  // save locally  
  setAnswers(prev => ({  
    ...prev,  
    [questionId]: option,  
  }));  
  
  setLockedQuestions(prev => ({  
    ...prev,  
    [questionId]: true,  
  }));  
  
  // send to backend  
  try {  
    await fetch("https://wealthbridges.online/ASSIGNMENT/lock_question.php", {  
      method: "POST",  
      headers: { "Content-Type": "application/x-www-form-urlencoded" },  
      body: `student_id=${student.student_id}&assignment_id=${currentAssignment.assignment_id}&question_id=${questionId}&answer=${option}&locked=1`,  
    });  
    console.log(`Answer for question ${questionId} sent successfully`);  
  } catch (err) {  
    console.log("Lock error:", err);  
  }  
};  
  
  
useEffect(() => {  
  if (remainingSeconds === null) return;  
  
  if (remainingSeconds <= 0) {  
    autoSubmitAssignment();  
    return;  
  }  
  
  timerRef.current = setTimeout(() => {  
    setRemainingSeconds(prev => (prev !== null ? prev - 1 : prev));  
  }, 1000);  
  
  return () => {  
    if (timerRef.current) clearTimeout(timerRef.current);  
  };  
}, [remainingSeconds]);  
  
  
useEffect(() => {  
  if (!currentAssignment || remainingSeconds === null) return;  
  
  const interval = setInterval(() => {  
    fetch("https://wealthbridges.online/ASSIGNMENT/update_remaining.php", {  
      method: "POST",  
      headers: { "Content-Type": "application/x-www-form-urlencoded" },  
      body: `assignment_id=${currentAssignment.assignment_id}&remaining_seconds=${remainingSeconds}`,  
    });  
  }, 5000); // every 5 seconds  
  
  return () => clearInterval(interval);  
}, [currentAssignment, remainingSeconds]);  
  
  
const autoSubmitAssignment = async () => {  
  try {  
    await fetch("https://wealthbridges.online/REACT-NATIVE-MOBILEAPP/submit_assignment.php", {  
      method: "POST",  
      headers: { "Content-Type": "application/json" },  
      body: JSON.stringify({  
        student_id: student?.student_id, // ✅  
        assignment_id: currentAssignment.assignment_id,  
        answers,  
      }),  
    });  
  
    alert("Time's up! Assignment submitted automatically.");  
    hideAssignmentsOverlay();  
  } catch (err) {  
    console.log("Auto-submit error:", err);  
  }  
};  
  
useEffect(() => {  
  if (!questions.length) return;  
  const firstCourse = questions[0].course_id;  
  setActiveCourseId(firstCourse);  
}, [questions]);  
  
  
  
  
const questionsByCourse = questions.reduce((acc: any, q: any) => {  
  if (!acc[q.course_id]) acc[q.course_id] = [];  
  acc[q.course_id].push(q);  
  return acc;  
}, {});  
  
  
const getCourseName = (courseId: number) => {  
  const course = registrationCourses.find(c => c.id === courseId);  
  return course?.course_name || `Course ${courseId}`;  
};  
  
  
  // SHOW / HIDE OVERLAYS  
  const showOverlayFunc = () => {  
    setShowCoursesOverlay(true);  
    overlayAnim.setValue(screenHeight);  
    setIsAnimating(true);  
    Animated.timing(overlayAnim, { toValue: screenHeight * 0.2, duration: 400, useNativeDriver: false }).start(() => setIsAnimating(false));  
  };  
  
  const hideOverlay = () => {  
    if (isAnimating) return;  
    setIsAnimating(true);  
    Animated.timing(overlayAnim, { toValue: screenHeight, duration: 300, useNativeDriver: false }).start(() => {  
      
    });  
  };  
  
  const showRegistrationOverlayFunc = () => {  
    setShowRegistrationOverlay(true);  
    registrationOverlayAnim.setValue(screenHeight);  
    Animated.timing(registrationOverlayAnim, { toValue: screenHeight * 0.2, duration: 400, useNativeDriver: false }).start();  
  };  
  
  const hideRegistrationOverlay = () => {  
    Animated.timing(registrationOverlayAnim, { toValue: screenHeight, duration: 300, useNativeDriver: false }).start(() => setShowRegistrationOverlay(false));  
  };  
    
  const handleAddCourse = () => {  
  setShowLimitModal(true);  
};  





// Materials
const showMaterialsOverlayFunc = () => {
  setShowMaterialsOverlay(true);
  materialsOverlayAnim.setValue(screenHeight);
  Animated.timing(materialsOverlayAnim, {
    toValue: screenHeight * 0.2,
    duration: 400,
    useNativeDriver: false,
  }).start();
};

const hideMaterialsOverlayFunc = () => {
  Animated.timing(materialsOverlayAnim, {
    toValue: screenHeight,
    duration: 300,
    useNativeDriver: false,
  }).start(() => setShowMaterialsOverlay(false));
};

// Academic Planning
const showAcademicPlanningOverlayFunc = () => {
  setShowAcademicPlanningOverlay(true);
  academicPlanningOverlayAnim.setValue(screenHeight);
  Animated.timing(academicPlanningOverlayAnim, {
    toValue: screenHeight * 0.2,
    duration: 400,
    useNativeDriver: false,
  }).start();
};

const hideAcademicPlanningOverlayFunc = () => {
  Animated.timing(academicPlanningOverlayAnim, {
    toValue: screenHeight,
    duration: 300,
    useNativeDriver: false,
  }).start(() => setShowAcademicPlanningOverlay(false));
};

const hideFooter = () => {
  Animated.timing(footerAnim, {
    toValue: 300, // slide down
    duration: 400,
    useNativeDriver: true,
  }).start(() => setShowFooter(false));
};

  const [fontsLoaded] = useFonts({
    Sacramento_400Regular,
  });

  if (!fontsLoaded) {
    return null;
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
    <Text style={styles.headerSub}>Student Courses</Text>
  </View>
</View>
        <TouchableOpacity style={styles.bell}><FontAwesome name="bell" size={22} color="#8B7355" /></TouchableOpacity>  
      </Animated.View> 
      

  <ScrollView contentContainerStyle={styles.scroll}>
    
          {/* BACKDROP CONTENT */}  
<ImageBackground
  source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/science.jpg" }}
  style={styles.bgImage}
  imageStyle={styles.bgImageRadius}   // 👈 important
  resizeMode="cover"
>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.50)" }}>

{/* PAGE TITLE SECTION */}
<View style={styles.pageTitleContainer}>
  <Text style={styles.pageSubtitle}>Lectures</Text>
  <Text style={styles.pageTitle}>Spatial Attitude</Text>
</View>
</View>
</ImageBackground>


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
    My Enrolled Courses
  </Text>

  {/* SyllabusTicker Component */}
  <SyllabusTicker courses={courses} />
</View>
<View style={{height:30}}/>
          
          
{/* ===== STUDENT COURSES VERTICAL PILLS ===== */}
<View style={styles.coursesPillsContainer}>
  {courses.length === 0 ? (
    <Text style={{ color: "#888", marginBottom: 15 }}>
      No courses enrolled yet.
    </Text>
  ) : (
    <View style={styles.verticalPillsWrapper}>
      {courses.map((course, index) => {
        // pick colors for pills
        const colors = ["#6f4a2d", "#d6a86a", "#f3eadf", "#8B7355", "#bfa16a"];
        const bgColor = colors[index % colors.length];

        return (
          <View
            key={course.id}
            style={[styles.coursePillVertical, { backgroundColor: bgColor }]}
          >
            <Text style={styles.coursePillTitle}>{course.course_name}</Text>
            <Text style={styles.coursePillInfo}>
              {course.course_credits} credits • {course.period} • {course.lecturer}
            </Text>
            <Text style={styles.coursePillDesc}>{course.course_description}</Text>
          </View>
        );
      })}
    </View>
  )}
</View>



          <View style={styles.card}>
  <Text style={styles.cardTitle}>Quick Actions</Text>

  <View style={styles.buttonsRow}>
    <TouchableOpacity style={styles.courseItemHalf} onPress={showRegistrationOverlayFunc}>
      <FontAwesome name="pencil" size={20} color="#d6a86a" />
      <Text style={styles.courseText}>Course Registration</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.courseItemHalf} onPress={showMaterialsOverlayFunc}>
      <FontAwesome name="folder-open" size={20} color="#d6a86a" />
      <Text style={styles.courseText}>Materials</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.courseItemHalf} onPress={showAcademicPlanningOverlayFunc}>
      <FontAwesome name="calendar" size={20} color="#d6a86a" />
      <Text style={styles.courseText}>Academic Planning</Text>
    </TouchableOpacity>
    
<TouchableOpacity
  style={styles.courseItemHalf}
  onPress={() => router.push("/timetable")}
>
  <FontAwesome name="list" size={20} color="#d6a86a" />
  <Text style={styles.courseText}>Class Schedule</Text>
</TouchableOpacity>

    <TouchableOpacity style={styles.courseItemHalf} onPress={handleAssignmentsClick}>
      <FontAwesome name="tasks" size={20} color="#d6a86a" />
      <Text style={styles.courseText}>Assignments</Text>
    </TouchableOpacity>
  </View>
</View>
          <View style={{ height: 220 }} />  
  </ScrollView>
  

      
      
      
{showFooter && (
  <Animated.View
    style={[
      styles.footer,
      { transform: [{ translateY: footerAnim }] },
    ]}
  >

    {/* X Button */}
    <TouchableOpacity style={styles.closeBtn} onPress={hideFooter}>
      <FontAwesome name="close" size={18} color="#fff" />
    </TouchableOpacity>

    {/* Left Content */}
    <View style={styles.footerContent}>
      <Text style={styles.progressTitle}>Your Progress</Text>
      <Text style={styles.progressPercent}>72%</Text>
      <Text style={styles.progressSub}>
        (The sky is the starting point of every schoolar)
      </Text>
    </View>

    {/* Paper Plane */}
    <View style={styles.sendCircle}>
      <FontAwesome name="paper-plane" size={18} color="peru" />
    </View>

    {/* Image */}
    <Image
      source={{ uri: "https://jstack-sigma.vercel.app/imperialbc/react-native-app/coursesfooter.png" }}
      style={styles.footerImage}
      resizeMode="contain"
    />

  </Animated.View>
)}
  
      {showOverlay && <SchoolActionOverlay onClose={() => setShowOverlay(false)} />}  
  

      {/* REGISTRATION OVERLAY */}  
      {showRegistrationOverlay && (  
        <Animated.View style={[styles.overlayContainer, { transform: [{ translateY: registrationOverlayAnim }] }]}>  
          <View style={styles.overlayHeader}>  
            <Text style={styles.overlayTitle}>Register a New Course</Text>  
            <TouchableOpacity onPress={hideRegistrationOverlay}><FontAwesome name="close" size={30} color="#fff" /></TouchableOpacity>  
          </View>  
            
<ScrollView contentContainerStyle={{ padding: 20 }}>  
{registrationCourses.map(course => {  
  const isEnrolled = courses.some(c => c.id === course.id);  
    return (  
    <View key={course.id} style={styles.overlayCourseItem}>  
      <Text style={styles.overlayCourseTitle}>{course.course_name}</Text>  
      <Text style={styles.overlayCourseInfo}>  
        {course.course_credits} credits • {course.period} • {course.lecturer}  
      </Text>  
      <Text style={styles.overlayCourseDesc}>  
        {course.course_description}  
      </Text>  
  
      {isEnrolled && (  
        <View style={styles.enrolledBadge}>  
          <Text style={styles.enrolledText}>Enrolled</Text>  
        </View>  
      )}  
  
      {!isEnrolled && (  
        <TouchableOpacity  
          style={styles.addCourseBtn}  
          onPress={handleAddCourse}  
        >  
          <FontAwesome name="plus" size={16} color="#fff" />  
        </TouchableOpacity>  
      )}  
    </View>  
  );  
})}  
</ScrollView>  
        </Animated.View>  
      )}  
        
        
      <Modal  
  isVisible={showLimitModal}  
  onBackdropPress={() => setShowLimitModal(false)}  
  animationIn="slideInUp"  
  animationOut="slideOutDown"  
  backdropOpacity={0.85}  
>  
  <View style={styles.limitModal}>  
    <FontAwesome name="warning" size={32} color="#d6a86a" />  
  
    <Text style={styles.limitTitle}>  
      Course Limit Reached  
    </Text>  
  
    <Text style={styles.limitMessage}>  
      You’ve reached the maximum number of courses allowed.  
      {"\n\n"}  
      Please contact the school admin or visit the school portal.  
    </Text>  
  
    <TouchableOpacity  
      style={styles.portalBtn}  
      onPress={() => Linking.openURL(SCHOOL_PORTAL_URL)}  
    >  
      <Text style={styles.portalBtnText}>Visit School Portal</Text>  
    </TouchableOpacity>  
  
    <TouchableOpacity  
      onPress={() => setShowLimitModal(false)}  
    >  
      <Text style={styles.cancelBtnText}>Cancel</Text>  
    </TouchableOpacity>  
  </View>  
</Modal>  
  
{/* ASSIGNMENTS OVERLAY */}  
{showAssignmentsOverlay && (  
  <Animated.View style={[styles.overlayContainer, { transform: [{ translateY: assignmentsOverlayAnim }] }]}>  
    <View style={styles.overlayHeader}>  
      <Text style={styles.overlayTitle}>  
  {currentAssignment?.assignment_name} •{" "}  
  {remainingSeconds !== null &&  
    `${Math.floor(remainingSeconds / 60)  
      .toString()  
      .padStart(2, "0")}:${(remainingSeconds % 60)  
      .toString()  
      .padStart(2, "0")}`}  
</Text>  
      <TouchableOpacity onPress={hideAssignmentsOverlay}>  
        <FontAwesome name="close" size={30} color="#fff" />  
      </TouchableOpacity>  
    </View>  
      
  <ScrollView  
  horizontal  
  showsHorizontalScrollIndicator={false}  
  style={{ marginBottom: 15 }}  
>  
  {Object.keys(questionsByCourse).map(courseId => (  
    <TouchableOpacity  
      key={courseId}  
      onPress={() => setActiveCourseId(Number(courseId))}  
      style={{  
        paddingVertical: 8,  
        paddingHorizontal: 16,  
        borderRadius: 20,  
        marginRight: 10,  
        backgroundColor:  
          activeCourseId === Number(courseId) ? "#6f4a2d" : "#333",  
      }}  
    >  
      <Text style={{ color: "#fff", fontWeight: "700" }}>  
        {getCourseName(Number(courseId))}  
      </Text>  
    </TouchableOpacity>  
  ))}  
</ScrollView>  
  
  
    <ScrollView contentContainerStyle={{ padding: 20 }}>  
{questionsByCourse[activeCourseId]?.map((q: any, index: number) => (  
        <View key={q.question_id} style={{ marginBottom: 20, backgroundColor: "#2a2a2a", padding: 15, borderRadius: 12 }}>  
          <Text style={{ color: "#fff", marginBottom: 8 }}>  
            {index + 1}. {q.question_text}  
          </Text>  
{["A", "B", "C", "D"].map(option => {  
  const isLocked = lockedQuestions[q.question_id];  
  const isSelected = answers[q.question_id] === option;  
  
  return (  
    <TouchableOpacity  
      key={option}  
      disabled={isLocked}  
      onPress={() => handleAnswerSelect(q.question_id, option)}  
      style={{  
        marginVertical: 6,  
        padding: 12,  
        borderRadius: 10,  
        backgroundColor: isSelected  
          ? "#6f4a2d"  
          : isLocked  
          ? "#444"  
          : "#1a1a1a",  
        borderWidth: 1,  
        borderColor: isSelected ? "#d6a86a" : "#333",  
      }}  
    >  
      <Text style={{ color: isSelected ? "#fff" : "#ccc" }}>  
        {option}. {q[`option_${option.toLowerCase()}`]}  
      </Text>  
    </TouchableOpacity>  
  );  
})}  
        </View>  
      ))}  
    </ScrollView>  
  </Animated.View>  
)}  



{/* Materials Overlay */}
{showMaterialsOverlay && (
  <Animated.View style={[styles.overlayContainer, { transform: [{ translateY: materialsOverlayAnim }] }]}>
    <View style={styles.overlayHeader}>
      <Text style={styles.overlayTitle}>Materials</Text>
      <TouchableOpacity onPress={hideMaterialsOverlayFunc}>
        <FontAwesome name="close" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: "#fff" }}>Your materials will appear here...</Text>
    </ScrollView>
  </Animated.View>
)}

{/* Academic Planning Overlay */}
{showAcademicPlanningOverlay && (
  <Animated.View
    style={[
      styles.overlayContainer,
      { transform: [{ translateY: academicPlanningOverlayAnim }] }
    ]}
  >
    <View style={styles.overlayHeader}>
      <Text style={styles.overlayTitle}>Academic Planning</Text>
      <TouchableOpacity onPress={hideAcademicPlanningOverlayFunc}>
        <FontAwesome name="close" size={30} color="#fff" />
      </TouchableOpacity>
    </View>

    <WebView
      source={{ uri: 'https://wealthbridges.online/HOME/app_academic_planning.php' }} // replace with your PHP page URL
      style={{ flex: 1, borderRadius: 12, overflow: 'hidden' }}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
    />
  </Animated.View>
)}
  
    </SafeAreaView>  
  );  
}  
  
// --- STYLES ---  
const styles = StyleSheet.create({  
  container: { flex: 1, backgroundColor: "#000" },  
  scroll: { padding: 20 },  
  header: { flexDirection: "row", gap: 12, padding: 15, marginTop: -10, alignItems: "center", },  
  headerText: { flex: 1 },  
  logo: { width: 42, height: 42,  alignItems: "center", justifyContent: "center" },  
  headerTitle: { fontSize: 14, fontWeight: "700", color: "#f3eadf" },  
  headerSub: { fontSize: 11, color: "#cbbba8" },  
  bell: { marginLeft: "auto" },  
  bgImage: {
  flex: 1,
  borderTopLeftRadius: 50,
  borderTopRightRadius: 50,
  overflow: "hidden",   // 👈 THIS makes the curve visible
},

bgImageRadius: {
  borderTopLeftRadius: 30,
  borderTopRightRadius: 30,
  borderBottomLeftRadius: 30,
  borderBottomRightRadius: 30,
},
  actionBar: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingHorizontal: 60,
  marginTop: 20,
},

rightActions: {
  flexDirection: "row",
  alignItems: "center",
},
iconCircle: {
  width: 38,
  height: 38,
  borderRadius: 19,
  backgroundColor: "#2a2a2a",
  justifyContent: "center",
  alignItems: "center",
},
pageTitleContainer: {
  paddingHorizontal: 20,
  marginTop: 15,
  marginBottom: 50,   // 👈 this adds space below
},

pageSubtitle: {
  color: "#cbbba8",
  fontSize: 13,
  marginBottom: 4,
},

pageTitle: {
  color: "#f3eadf",
  fontSize: 30,
  fontWeight: "800",
},
  
  coursesPillsContainer: {
  paddingHorizontal: 20,
  marginBottom: 30,
},

verticalPillsWrapper: {
  flexDirection: "column",
  gap: 15, // space between pills vertically
},

coursePillVertical: {
  paddingVertical: 15,
  paddingHorizontal: 30,
  borderRadius: 50, // pill shape
  marginVertical: 5,
},

coursePillTitle: {
  color: "#fff",
  fontWeight: "800",
  fontSize: 16,
  marginBottom: 4,
},

coursePillInfo: {
  color: "#000",
  fontSize: 12,
  marginBottom: 6,
},

coursePillDesc: {
  color: "#111",
  fontSize: 12,
  lineHeight: 16,
},
  card: { backgroundColor: "rgba(60, 40, 20, 0.50)", padding: 15, borderRadius: 15, marginBottom: 20 },  
  buttonsRow: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between", // spreads them evenly
  gap: 10, // space between buttons
},

courseItemHalf: {
  flexBasis: "48%", // each button ~half width
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#000",
  padding: 15,
  borderRadius: 12,
  marginBottom: 10,
},
  cardTitle: { color: "beige", fontSize: 16, fontWeight: "700", marginBottom: 10 },  
  courseItem: { flexDirection: "row", alignItems: "center", backgroundColor: "#2a2a2a", padding: 15, borderRadius: 12, marginBottom: 15 },  
  courseText: { color: "#f3eadf", fontWeight: "700", marginLeft: 12 },  
  
  footer: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  height: 180, // 2-screen-feel tall footer
  backgroundColor: "rgba(60, 40, 20, 0.80)",
  borderTopLeftRadius: 25,
  borderTopRightRadius: 25,
  padding: 20,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

footerContent: {
  flex: 1,
},
closeBtn: {
  position: "absolute",
  top: 15,
  left: 35,
  zIndex: 10,
},

progressTitle: {
  color: "#fff",
  fontSize: 28,
  fontWeight: "600",
  fontFamily: "Sacramento_400Regular",
},

progressPercent: {
  color: "#d6a86a",
  fontSize: 28,
  fontWeight: "bold",
  marginTop: 5,
},

progressSub: {
  color: "#aaa",
  fontSize: 12,
  marginTop: 4,
},

sendCircle: {
  width: 45,
  height: 45,
  borderRadius: 25,
  backgroundColor: "#000",
  justifyContent: "center",
  alignItems: "center",
  position: "absolute",
  right: 20,
  top: 20,
},

footerImage: {
  position: "absolute",
  right: 20,
  top: -55, // 🔥 makes it slightly come out
  width: 210,
  height: 250,
},


  overlayContainer: { position: "absolute", left: 0, right: 0, height: screenHeight * 0.9, backgroundColor: "rgba(0,0,0,0.65)", borderTopLeftRadius: 20, borderTopRightRadius: 20, zIndex: 999, elevation: 50 },  
  overlayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "#444" },  
  overlayTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },  
  overlayCourseItem: { backgroundColor: "#2a2a2a", padding: 15, borderRadius: 12, marginBottom: 15, flexDirection: "column" },  
  overlayCourseTitle: { color: "#f3eadf", fontWeight: "700", fontSize: 16, marginBottom: 5 },  
  overlayCourseInfo: { color: "#ccc", fontSize: 12 },  
  overlayCourseDesc: { color: "#aaa", fontSize: 12, marginTop: 2 },  
  enrolledBadge: {  
    position: "absolute",  
    right: 15,  
    top: 15,  
    backgroundColor: "peru",  
    paddingHorizontal: 10,  
    paddingVertical: 4,  
    borderRadius: 12,  
  },  
  enrolledText: {  
    color: "#000",  
    fontSize: 13,  
    fontWeight: "900",  
  },  
  addCourseBtn: {  
    position: "absolute",  
    right: 15,  
    top: 15,  
    width: 28,  
    height: 28,  
    borderRadius: 14,  
    backgroundColor: "#6f4a2d",  
    alignItems: "center",  
    justifyContent: "center",  
    elevation: 5,  
  },  
  limitModal: {  
    backgroundColor: "#1A1A1A",  
    padding: 25,  
    borderRadius: 20,  
    alignItems: "center",  
  },  
  limitTitle: {  
    color: "#f3eadf",  
    fontSize: 18,  
    fontWeight: "800",  
    marginTop: 12,  
    marginBottom: 10,  
  },  
  limitMessage: {  
    color: "#cbbba8",  
    fontSize: 14,  
    textAlign: "center",  
    marginBottom: 20,  
    lineHeight: 20,  
  },  
  portalBtn: {  
    backgroundColor: "#6f4a2d",  
    paddingVertical: 12,  
    paddingHorizontal: 30,  
    borderRadius: 30,  
    width: "100%",  
    marginBottom: 12,  
  },  
  portalBtnText: {  
    color: "#fff",  
    textAlign: "center",  
    fontWeight: "800",  
  },  
  cancelBtnText: {  
    color: "#aaa",  
    fontSize: 14,  
  },  
});
