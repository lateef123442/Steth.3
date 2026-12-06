import React, { useEffect, useRef, useState } from "react";
import { Alert, Animated, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { colors, radii, spacing, type, shadow, motion } from "../theme/tokens";
import { LinearGradient } from "expo-linear-gradient";
import PressableScale from "../components/animated/PressableScale";
import PulseRing from "../components/animated/PulseRing";

type TabKey = "Home" | "Study" | "Test" | "Chat" | "More";
const SUBJECTS = ["Use of English", "Mathematics", "Biology", "Chemistry", "Physics", "Government", "Economics", "Literature"];
const EVENTS = [
  { day: "07", month: "DEC 2026", title: "Get ready for UTME registration", detail: "A simple checklist to help you prepare your details and documents" },
  { day: "12", month: "DEC 2026", title: "Your weekly CBT practice", detail: "Set aside time for a timed practice session this week" },
  { day: "18", month: "DEC 2026", title: "Study planning day", detail: "Review your subjects and organise your reading timetable" },
];
const NEWS = [
  { tag: "JAMB PREP", title: "Your 2027 UTME preparation checklist", date: "06 Dec 2026", icon: "document-text-outline" as const, tint: "#E5F3E8" },
  { tag: "STUDY TIPS", title: "How to build a steady daily reading routine", date: "05 Dec 2026", icon: "book-outline" as const, tint: "#F0EAFB" },
  { tag: "CBT GUIDE", title: "Five ways to feel more confident during CBT practice", date: "04 Dec 2026", icon: "laptop-outline" as const, tint: "#FFF1E3" },
];

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{title}</Text>{!!action && <Text onPress={onAction} style={styles.sectionAction}>{action}</Text>}</View>;
}
function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <View style={styles.pageHeader}><Text style={styles.pageEyebrow}>{eyebrow}</Text><Text style={styles.pageTitle}>{title}</Text><Text style={styles.pageDescription}>{description}</Text></View>;
}
function SimulatorCard({ jamb, onPress }: { jamb?: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} haptic="selection" style={[styles.simulatorCard, jamb ? styles.jambSimulator : styles.generalSimulator]}>
      <LinearGradient
        colors={jamb ? (["#E8F7EF", "#DCEFE8", "#E8F0F8"] as const) : (["#FFF8EE", "#FBEBD8", "#F8F0EA"] as const)}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}
      />
      <View style={[styles.simulatorIcon, jamb ? styles.jambSimulatorIcon : styles.generalSimulatorIcon]}>
        <Ionicons name={jamb ? "school-outline" : "desktop-outline"} size={29} color={jamb ? "#087B4C" : "#C96A1B"} />
      </View>
      <View style={styles.simulatorCopy}>
        <View style={styles.simulatorEyebrowRow}>
          <Text style={[styles.simulatorEyebrow, jamb && styles.simulatorEyebrowGreen]}>{jamb ? "UTME PREPARATION" : "PRACTICE SPACE"}</Text>
          <Ionicons name="arrow-up-right-box" size={15} color={jamb ? "#087B4C" : "#A45A23"} />
        </View>
        <Text style={[styles.simulatorTitle, jamb && styles.jambSimulatorTitle]}>{jamb ? "JAMB CBT Simulator" : "CBT Simulator"}</Text>
        <Text style={styles.simulatorDescription}>{jamb ? "Build exam confidence with UTME-style practice." : "Set up a focused computer-based practice session."}</Text>
        <View style={styles.cardLink}><Text style={[styles.cardLinkText, jamb && styles.cardLinkGreen]}>Explore simulator</Text><Ionicons name="arrow-forward" size={14} color={jamb ? "#087B4C" : "#B85D12"} /></View>
      </View>
      {jamb && <><View pointerEvents="none" style={styles.ringOne} /><View pointerEvents="none" style={styles.ringTwo} /></>}
    </PressableScale>
  );
}
function QuickLink({ title, detail, icon, background, accent, onPress }: { title: string; detail: string; icon: keyof typeof Ionicons.glyphMap; background: string; accent: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} haptic="selection" style={[styles.quickLink, { backgroundColor: background }]}>
      <View style={styles.quickLinkTop}><View style={[styles.quickLinkIcon, { backgroundColor: accent }]}><Ionicons name={icon} size={22} color="#FFFFFF" /></View><Ionicons name="arrow-up-right-box" size={17} color={colors.textFaint} /></View>
      <View><Text style={styles.quickLinkTitle}>{title}</Text><Text style={styles.quickLinkDetail}>{detail}</Text></View>
    </PressableScale>
  );
}
function EventCard({ item, onPress }: { item: (typeof EVENTS)[number]; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} haptic="light" style={styles.eventCard}>
      <View style={styles.eventTopRow}><View style={styles.eventDate}><Ionicons name="calendar" size={14} color="#B85D12" /><Text style={styles.eventDateText}>{item.day} {item.month}</Text></View><Ionicons name="arrow-up-right-box" size={17} color={colors.textFaint} /></View>
      <Text style={styles.eventTitle}>{item.title}</Text><Text style={styles.eventDetail}>{item.detail}</Text>
    </PressableScale>
  );
}

export default function JambDashboardScreen() {
  const navigation = useNavigation<NavigationProp<{ JambAuth: undefined }>>();
  const [activeTab, setActiveTab] = useState<TabKey>("Home");
  const pageTransition = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    pageTransition.setValue(0);
    Animated.timing(pageTransition, { toValue: 1, duration: motion.timingMedium.duration, useNativeDriver: true }).start();
  }, [activeTab, pageTransition]);
  const [studyFocus, setStudyFocus] = useState("Past Questions");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(["Use of English", "Mathematics", "Biology", "Chemistry"]);
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessages, setChatMessages] = useState<string[]>(["Welcome to the JAMB study circle! Share a question or a study tip."]);
  const demoNotice = (name: string) => Alert.alert(name, "This is a front-end preview. This feature will be connected in a later phase; no data is being sent or saved.");
  const openStudy = (focus: string) => { setStudyFocus(focus); setActiveTab("Study"); };
  const toggleSubject = (subject: string) => setSelectedSubjects((current) => current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject]);

  const renderHome = () => <>
    <View style={styles.welcomeRow}>
      <View style={styles.welcomeCopy}><Text style={styles.welcomeEyebrow}>YOUR PERSONAL STUDY SPACE</Text><Text style={styles.welcomeTitle}>Hello, future scholar.</Text><Text style={styles.welcomeSubtitle}>A focused step today brings your goal closer.</Text></View>
      <PressableScale onPress={() => demoNotice("Notifications")} haptic="selection" style={styles.headerIcon}><Ionicons name="notifications-outline" size={21} color={colors.ink} /><View style={styles.notificationDot} /></PressableScale>
      <PressableScale onPress={() => setActiveTab("More")} haptic="selection" style={styles.avatar}><Ionicons name="person-outline" size={20} color={colors.tealDeep} /></PressableScale>
    </View>

    <LinearGradient colors={["#10162C", "#17354B", "#12685F"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promoBanner}>
      <View style={styles.promoBadge}><Ionicons name="sparkles" size={13} color="#9DE8D7" /><Text style={styles.promoBadgeText}>STETH JAMB PREP</Text></View>
      <Text style={styles.promoTitle}>Make your next score your best one.</Text>
      <Text style={styles.promoDescription}>Practise with purpose, understand every topic and build confidence before exam day.</Text>
      <PressableScale onPress={() => setActiveTab("Test")} haptic="medium" style={styles.promoButtonOuter}>
        <LinearGradient colors={["#F8D88B", "#F3BD55"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promoButton}>
          <Text style={styles.promoButtonText}>Start practising</Text><Ionicons name="arrow-forward" size={16} color={colors.ink} />
        </LinearGradient>
      </PressableScale>
      <View pointerEvents="none" style={styles.promoPulse}><PulseRing size={126} strokeWidth={3} progress={1} color="rgba(132,229,208,0.55)" trackColor="rgba(255,255,255,0.11)" pulse><View style={styles.promoPulseCenter}><Ionicons name="school" size={28} color="#B9F0E4" /></View></PulseRing></View>
      <View style={styles.promoCircleOne} /><View style={styles.promoCircleTwo} />
    </LinearGradient>

    <SectionTitle title="CBT simulators" action="View all" onAction={() => setActiveTab("Test")} />
    <SimulatorCard onPress={() => setActiveTab("Test")} /><SimulatorCard jamb onPress={() => setActiveTab("Test")} />

    <SectionTitle title="Quick links" action="Explore" onAction={() => setActiveTab("Study")} />
    <View style={styles.quickGrid}>
      <QuickLink title="Past questions" detail="Practise by subject" icon="timer-outline" background="#EAF5EF" accent="#12865A" onPress={() => openStudy("Past Questions")} />
      <QuickLink title="MySchool Store" detail="Study essentials" icon="bag-handle-outline" background="#F0F4E9" accent="#759D20" onPress={() => demoNotice("MySchool Store")} />
      <QuickLink title="Video lessons" detail="Learn topic by topic" icon="play-circle-outline" background="#F2EDFB" accent="#9060C8" onPress={() => openStudy("Video Lessons")} />
      <QuickLink title="Recommended novels" detail="Reading resources" icon="book-outline" background="#EDF2FB" accent="#557EC0" onPress={() => openStudy("Novels")} />
    </View>

    <SectionTitle title="Upcoming events" action="View all" onAction={() => demoNotice("Upcoming events")} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>{EVENTS.map((item) => <EventCard key={item.day} item={item} onPress={() => demoNotice(item.title)} />)}</ScrollView>

    <SectionTitle title="News & updates" action="View all" onAction={() => demoNotice("JAMB updates")} />
    {NEWS.map((item) => <PressableScale key={item.title} onPress={() => demoNotice(item.title)} haptic="light" style={styles.newsCard}><View style={styles.newsCopy}><Text style={styles.newsTag}>{item.tag}</Text><Text style={styles.newsTitle}>{item.title}</Text><Text style={styles.newsDate}>{item.date}  ·  Sample update</Text></View><View style={[styles.newsIcon, { backgroundColor: item.tint }]}><Ionicons name={item.icon} size={25} color={colors.ink} /></View><Ionicons name="chevron-forward" size={16} color={colors.textFaint} /></PressableScale>)}
    <Text style={styles.sampleNote}>Events and news shown here are sample interface content.</Text>
  </>;

  const renderStudy = () => <>
    <PageHeader eyebrow="YOUR LEARNING SPACE" title="Study Hub" description="Find the resources you need and keep your preparation moving." />
    <View style={styles.studyProgressCard}><View style={styles.progressIcon}><Ionicons name="book" size={22} color="#FFFFFF" /></View><View style={{ flex: 1 }}><Text style={styles.progressTitle}>Your study plan</Text><Text style={styles.progressDescription}>Your learning progress will appear here.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.textMuted} /></View>
    <SectionTitle title="Study resources" /><View style={styles.studyChips}>{["Past Questions", "Video Lessons", "Novels"].map((item) => <PressableScale key={item} onPress={() => setStudyFocus(item)} style={[styles.studyChip, studyFocus === item && styles.studyChipActive]}><Text style={[styles.studyChipText, studyFocus === item && styles.studyChipTextActive]}>{item}</Text></PressableScale>)}</View>
    <View style={styles.studyFeatureCard}><View style={styles.studyFeatureIcon}><Ionicons name={studyFocus === "Video Lessons" ? "play" : studyFocus === "Novels" ? "book" : "documents"} size={25} color="#FFFFFF" /></View><Text style={styles.studyFeatureTitle}>{studyFocus}</Text><Text style={styles.studyFeatureDescription}>{studyFocus === "Past Questions" ? "Practise with subject-based questions and review your answers." : studyFocus === "Video Lessons" ? "Learn difficult topics with short, focused lesson videos." : "Browse recommended reading materials for your preparation."}</Text><PressableScale onPress={() => demoNotice(studyFocus)} style={styles.outlineButton}><Text style={styles.outlineButtonText}>Open {studyFocus.toLowerCase()}</Text><Ionicons name="arrow-forward" size={15} color={colors.tealDeep} /></PressableScale></View>
    <SectionTitle title="Your UTME subjects" /><View style={styles.subjectGrid}>{SUBJECTS.slice(0, 6).map((subject, index) => <PressableScale key={subject} onPress={() => demoNotice(subject)} style={styles.subjectCard}><View style={[styles.subjectDot, { backgroundColor: ["#E4F4E9", "#F0EAFB", "#FFF1E3", "#E7F1FC", "#F9EAF0", "#EBF4F4"][index] }]}><Ionicons name="book-outline" size={19} color={colors.ink} /></View><Text style={styles.subjectName}>{subject}</Text><Ionicons name="chevron-forward" size={16} color={colors.textFaint} /></PressableScale>)}</View>
  </>;

  const renderTest = () => <>
    <PageHeader eyebrow="PRACTISE WITH CONFIDENCE" title="Test Centre" description="Choose how you want to practise today." />
    <SimulatorCard jamb onPress={() => demoNotice("JAMB CBT Simulator")} /><SectionTitle title="Choose a practice mode" />
    <View style={styles.modeGrid}>{[
      { title: "Quick Practice", detail: "A short set of questions", icon: "flash-outline" as const, tint: "#E8F5E9" },
      { title: "Timed Practice", detail: "Work against the clock", icon: "timer-outline" as const, tint: "#FFF1E3" },
      { title: "Full Mock Exam", detail: "Try a complete test", icon: "clipboard-outline" as const, tint: "#EAF1FB" },
      { title: "Past Questions", detail: "Practice by subject", icon: "documents-outline" as const, tint: "#F1EAFB" },
    ].map((item) => <PressableScale key={item.title} onPress={() => demoNotice(item.title)} style={styles.modeCard}><View style={[styles.modeIcon, { backgroundColor: item.tint }]}><Ionicons name={item.icon} size={21} color={colors.ink} /></View><Text style={styles.modeTitle}>{item.title}</Text><Text style={styles.modeDescription}>{item.detail}</Text></PressableScale>)}</View>
    <SectionTitle title="Select your subjects" /><Text style={styles.helperText}>Choose the subjects you want included in your practice preview.</Text>
    <View style={styles.subjectPills}>{SUBJECTS.map((subject) => { const selected = selectedSubjects.includes(subject); return <PressableScale key={subject} onPress={() => toggleSubject(subject)} style={[styles.subjectPill, selected && styles.subjectPillSelected]}><Ionicons name={selected ? "checkmark-circle" : "ellipse-outline"} size={15} color={selected ? "#FFFFFF" : colors.textMuted} /><Text style={[styles.subjectPillText, selected && styles.subjectPillTextSelected]}>{subject}</Text></PressableScale>; })}</View>
    <View style={styles.selectionSummary}><Text style={styles.selectionText}>{selectedSubjects.length} subject{selectedSubjects.length === 1 ? "" : "s"} selected</Text><PressableScale onPress={() => demoNotice("Practice session")} style={styles.startButton}><Text style={styles.startButtonText}>Start practice</Text><Ionicons name="arrow-forward" size={16} color="#FFFFFF" /></PressableScale></View>
    <Text style={styles.sampleNote}>Practice sessions are visual previews only; questions and scoring are not connected yet.</Text>
  </>;

  const renderChat = () => <>
    <PageHeader eyebrow="LEARN TOGETHER" title="Study Circle" description="A space to share ideas, ask questions and stay motivated." />
    <View style={styles.communityCard}><View style={styles.communityIcon}><Ionicons name="people" size={26} color="#FFFFFF" /></View><Text style={styles.communityTitle}>Your JAMB community</Text><Text style={styles.communityDescription}>Connect with other candidates preparing for the same goal.</Text><PressableScale onPress={() => demoNotice("Study groups")} style={styles.communityButton}><Text style={styles.communityButtonText}>Explore study groups</Text></PressableScale></View>
    <SectionTitle title="Recent discussions" action="See all" onAction={() => demoNotice("Discussions")} />
    {[{ name: "Use of English", msg: "Any tips for comprehension questions?", time: "Just now", icon: "chatbubble-ellipses-outline" as const }, { name: "Biology study circle", msg: "Today’s topic: Cell structure", time: "Yesterday", icon: "leaf-outline" as const }, { name: "Maths practice", msg: "Working through simultaneous equations", time: "2 days ago", icon: "calculator-outline" as const }].map((chat) => <PressableScale key={chat.name} onPress={() => demoNotice(chat.name)} style={styles.discussionRow}><View style={styles.discussionIcon}><Ionicons name={chat.icon} size={20} color={colors.tealDeep} /></View><View style={{ flex: 1 }}><Text style={styles.discussionTitle}>{chat.name}</Text><Text style={styles.discussionMessage}>{chat.msg}</Text></View><Text style={styles.discussionTime}>{chat.time}</Text></PressableScale>)}
    <View style={styles.messagePreview}><Text style={styles.messagePreviewTitle}>Try the message box</Text><Text style={styles.messagePreviewHint}>Messages stay on this screen during this demo only.</Text><View style={styles.messageInputRow}><TextInput value={chatDraft} onChangeText={setChatDraft} placeholder="Write a study note..." placeholderTextColor={colors.textFaint} style={styles.messageInput} /><PressableScale onPress={() => { if (!chatDraft.trim()) return; setChatMessages((items) => [...items, chatDraft.trim()]); setChatDraft(""); }} style={styles.sendButton}><Ionicons name="send" color="#FFFFFF" size={17} /></PressableScale></View>{chatMessages.map((message, i) => <Text key={`${i}-${message}`} style={styles.localMessage}>{message}</Text>)}</View>
  </>;

  const renderMore = () => <>
    <PageHeader eyebrow="YOUR ACCOUNT" title="More" description="Your JAMB Prep space and preferences." />
    <View style={styles.profileCard}><View style={styles.profileAvatar}><Ionicons name="person" size={27} color={colors.tealDeep} /></View><View style={{ flex: 1 }}><Text style={styles.profileName}>JAMB Candidate</Text><Text style={styles.profileSubtitle}>Preview account · Not signed in</Text></View><Ionicons name="chevron-forward" size={18} color={colors.textMuted} /></View>
    <View style={styles.statsRow}><View style={styles.statCard}><Text style={styles.statValue}>0</Text><Text style={styles.statLabel}>Tests taken</Text></View><View style={styles.statCard}><Text style={styles.statValue}>0</Text><Text style={styles.statLabel}>Study days</Text></View><View style={styles.statCard}><Text style={styles.statValue}>—</Text><Text style={styles.statLabel}>Best score</Text></View></View>
    <SectionTitle title="Your space" />{[
      { title: "Saved questions", icon: "bookmark-outline" as const }, { title: "Study timetable", icon: "calendar-outline" as const }, { title: "Notifications", icon: "notifications-outline" as const }, { title: "Help and support", icon: "help-circle-outline" as const }, { title: "Settings", icon: "settings-outline" as const },
    ].map((item) => <PressableScale key={item.title} onPress={() => demoNotice(item.title)} style={styles.moreRow}><View style={styles.moreIcon}><Ionicons name={item.icon} size={19} color={colors.tealDeep} /></View><Text style={styles.moreTitle}>{item.title}</Text><Ionicons name="chevron-forward" size={17} color={colors.textFaint} /></PressableScale>)}
    <PressableScale onPress={() => navigation.goBack()} style={styles.signOutButton}><Ionicons name="log-out-outline" size={17} color={colors.danger} /><Text style={styles.signOutText}>Back to JAMB access</Text></PressableScale>
  </>;

  const renderActiveScreen = () => activeTab === "Study" ? renderStudy() : activeTab === "Test" ? renderTest() : activeTab === "Chat" ? renderChat() : activeTab === "More" ? renderMore() : renderHome();
  const tabs: { key: TabKey; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "Home", icon: "home-outline", activeIcon: "home" }, { key: "Study", icon: "book-outline", activeIcon: "book" }, { key: "Test", icon: "checkbox-outline", activeIcon: "checkbox" }, { key: "Chat", icon: "chatbubbles-outline", activeIcon: "chatbubbles" }, { key: "More", icon: "person-outline", activeIcon: "person" },
  ];
  return <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
    <View style={styles.flex}>
      <Animated.View style={[styles.flex, { opacity: pageTransition, transform: [{ translateY: pageTransition.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
        <ScrollView key={activeTab} showsVerticalScrollIndicator={false} contentContainerStyle={styles.screenContent}>{renderActiveScreen()}</ScrollView>
      </Animated.View>
      {activeTab === "Home" && <PressableScale onPress={() => setActiveTab("Test")} haptic="medium" style={styles.floatingAction}><LinearGradient colors={["#F7D88C", "#F2BD55"]} style={styles.floatingGradient}><Ionicons name="add" size={29} color={colors.ink} /></LinearGradient></PressableScale>}
      <View style={styles.bottomNav}>{tabs.map((tab) => { const active = activeTab === tab.key; return <PressableScale key={tab.key} onPress={() => setActiveTab(tab.key)} haptic="selection" style={[styles.tabButton, active && styles.tabButtonActive]} accessibilityRole="button" accessibilityState={{ selected: active }}><View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}><Ionicons name={active ? tab.activeIcon : tab.icon} size={21} color={active ? colors.tealDeep : colors.textFaint} />{tab.key === "Chat" && <View style={styles.chatDot} />}</View><Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.key}</Text></PressableScale>; })}</View>
    </View>
  </SafeAreaView>;
}


const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: "#F5F7FB" },
  screenContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 124 },
  welcomeRow: { flexDirection: "row", alignItems: "center", marginBottom: 22 }, welcomeCopy: { flex: 1 },
  welcomeTitle: { color: colors.ink, fontSize: 27, lineHeight: 33, fontFamily: type.h1.fontFamily, letterSpacing: -0.7 },
  welcomeSubtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 4, fontFamily: type.body.fontFamily },
  headerIcon: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: "#E7ECF2", backgroundColor: colors.card, alignItems: "center", justifyContent: "center", marginLeft: 9, ...shadow.card },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#E4F4EF", borderWidth: 1, borderColor: "#D5ECE4", alignItems: "center", justifyContent: "center", marginLeft: 9 },
  promoBanner: { minHeight: 242, borderRadius: 26, padding: 23, marginBottom: 23, overflow: "hidden", justifyContent: "center" },
  promoBadge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.10)", borderWidth: 1, borderColor: "rgba(255,255,255,0.14)", borderRadius: radii.pill, paddingHorizontal: 11, paddingVertical: 7 },
  promoBadgeText: { color: "#B9F0E4", fontSize: 9, letterSpacing: 1.3, fontFamily: type.bodyBold.fontFamily },
  promoTitle: { color: "#FFFFFF", fontSize: 26, lineHeight: 33, marginTop: 15, fontFamily: type.h1.fontFamily, maxWidth: 218, letterSpacing: -0.7, zIndex: 1 },
  promoDescription: { color: "#D5E7E8", fontSize: 11, lineHeight: 18, marginTop: 8, maxWidth: 225, fontFamily: type.body.fontFamily, zIndex: 1 },
  promoButton: { minHeight: 43, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: radii.pill, paddingHorizontal: 17, paddingVertical: 11 },
  promoButtonText: { color: colors.ink, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  promoCircleOne: { position: "absolute", width: 205, height: 205, borderRadius: 103, borderWidth: 1, borderColor: "rgba(255,255,255,0.10)", right: -83, top: -68 },
  promoCircleTwo: { position: "absolute", width: 155, height: 155, borderRadius: 78, borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", right: -58, top: -42 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 26, marginBottom: 14 },
  sectionTitle: { color: colors.ink, fontSize: 18, letterSpacing: -0.25, fontFamily: type.h3.fontFamily }, sectionAction: { color: colors.tealDeep, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  simulatorCard: { minHeight: 137, borderRadius: 22, padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 13, borderWidth: 1, borderColor: "rgba(18,43,54,0.06)", overflow: "hidden", ...shadow.card },
  generalSimulator: { backgroundColor: "#FFF5E9", borderColor: "#F0E2CF" }, jambSimulator: { backgroundColor: "#E5F4EB", borderColor: "#D0E9DA" },
  simulatorIcon: { width: 66, height: 66, borderRadius: 22, alignItems: "center", justifyContent: "center", marginRight: 14, backgroundColor: "rgba(255,255,255,0.72)", borderWidth: 1, borderColor: "rgba(255,255,255,0.9)" },
  generalSimulatorIcon: { backgroundColor: "#FFFFFF" }, jambSimulatorIcon: { backgroundColor: "#FFFFFF" }, simulatorCopy: { flex: 1, zIndex: 1 },
  simulatorTitle: { color: "#70451D", fontSize: 16, lineHeight: 21, fontFamily: type.h3.fontFamily, marginTop: 4 }, jambSimulatorTitle: { color: "#075B3A" },
  simulatorDescription: { color: "#65746F", fontSize: 11, lineHeight: 16, marginTop: 4, fontFamily: type.body.fontFamily },
  cardLink: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 9 }, cardLinkText: { color: "#A85E23", fontSize: 10, fontFamily: type.bodyBold.fontFamily }, cardLinkGreen: { color: "#087B4C" },
  ringOne: { position: "absolute", width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: "rgba(15,125,72,0.10)", left: -95, top: -42 }, ringTwo: { position: "absolute", width: 165, height: 165, borderRadius: 83, borderWidth: 1, borderColor: "rgba(15,125,72,0.10)", left: -66, top: -14 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  quickLink: { width: "48.4%", minHeight: 146, borderRadius: 21, padding: 15, justifyContent: "space-between", overflow: "hidden", borderWidth: 1, borderColor: "rgba(16,22,44,0.04)", ...shadow.card },
  quickLinkTitle: { color: colors.ink, fontSize: 14, lineHeight: 19, fontFamily: type.h3.fontFamily, letterSpacing: -0.2 },
  quickLinkIcon: { width: 43, height: 43, borderRadius: 15, alignItems: "center", justifyContent: "center" }, quickArrow: { position: "absolute", top: spacing.sm, right: spacing.sm },
  horizontalList: { paddingRight: 20, gap: 12 }, eventCard: { width: 268, minHeight: 164, backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: "#E9EDF2", padding: 16, ...shadow.card },
  eventDate: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radii.pill, borderWidth: 1, borderColor: "#F0E2D0", backgroundColor: "#FFF8EF" },
  eventDateText: { color: "#93551F", fontSize: 9, letterSpacing: 0.35, fontFamily: type.bodyBold.fontFamily }, eventTitle: { color: colors.ink, fontSize: 15, lineHeight: 21, marginTop: 16, fontFamily: type.h3.fontFamily }, eventDetail: { color: colors.textMuted, fontSize: 10, lineHeight: 15, marginTop: 5, fontFamily: type.body.fontFamily },
  newsCard: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderWidth: 1, borderColor: "#E9EDF2", borderRadius: 19, padding: 13, marginBottom: 11, minHeight: 108, ...shadow.card },
  newsCopy: { flex: 1, paddingRight: spacing.md }, newsTag: { color: colors.tealDeep, fontSize: 9, letterSpacing: 0.9, fontFamily: type.bodyBold.fontFamily },
  newsTitle: { color: colors.ink, fontSize: 13, lineHeight: 19, fontFamily: type.h3.fontFamily, marginTop: 5 }, newsDate: { color: colors.textFaint, fontSize: 9, marginTop: 7, fontFamily: type.body.fontFamily },
  newsIcon: { width: 61, height: 61, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 8 },
  sampleNote: { textAlign: "center", color: colors.textFaint, fontSize: 10, lineHeight: 15, marginTop: spacing.sm, marginBottom: spacing.md, fontFamily: type.body.fontFamily },
  pageHeader: { marginTop: 9, marginBottom: 22 }, pageEyebrow: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1.5, fontFamily: type.bodyBold.fontFamily },
  pageTitle: { color: colors.ink, fontSize: 30, lineHeight: 36, marginTop: 6, fontFamily: type.h1.fontFamily, letterSpacing: -0.7 }, pageDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 19, marginTop: 6, fontFamily: type.body.fontFamily },

  studyProgressCard: { flexDirection: "row", alignItems: "center", gap: 13, backgroundColor: colors.ink, padding: 18, borderRadius: 21, ...shadow.card },
  progressIcon: { width: 44, height: 44, borderRadius: radii.md, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }, progressTitle: { color: "#FFFFFF", fontSize: 14, fontFamily: type.h3.fontFamily }, progressDescription: { color: "#D4E0E8", fontSize: 11, marginTop: 3, fontFamily: type.body.fontFamily },
  studyChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md }, studyChip: { borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }, studyChipActive: { backgroundColor: colors.tealDeep, borderColor: colors.tealDeep }, studyChipText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily }, studyChipTextActive: { color: "#FFFFFF" },
  studyFeatureCard: { borderRadius: 21, backgroundColor: "#E8F5EF", padding: 18, marginBottom: 14, borderWidth: 1, borderColor: "#D6EADF" }, studyFeatureIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.tealDeep, alignItems: "center", justifyContent: "center" }, studyFeatureTitle: { color: colors.ink, fontSize: 17, marginTop: spacing.md, fontFamily: type.h3.fontFamily }, studyFeatureDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: spacing.xs, fontFamily: type.body.fontFamily },
  outlineButton: { flexDirection: "row", alignItems: "center", gap: spacing.sm, alignSelf: "flex-start", marginTop: spacing.md, borderWidth: 1, borderColor: "#B8DCC4", backgroundColor: "rgba(255,255,255,0.65)", borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }, outlineButtonText: { color: colors.tealDeep, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  subjectGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.sm }, subjectCard: { width: "48.5%", minHeight: 66, flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderWidth: 1, borderColor: "#E9EDF2", borderRadius: 15, padding: 9, gap: 8 }, subjectDot: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" }, subjectName: { flex: 1, color: colors.text, fontSize: 11, fontFamily: type.bodySemibold.fontFamily },
  modeGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.md }, modeCard: { width: "48.5%", minHeight: 132, padding: 15, backgroundColor: colors.card, borderWidth: 1, borderColor: "#E9EDF2", borderRadius: 19, ...shadow.card }, modeIcon: { width: 40, height: 40, borderRadius: radii.md, alignItems: "center", justifyContent: "center" }, modeTitle: { color: colors.text, fontSize: 13, fontFamily: type.h3.fontFamily, marginTop: spacing.sm }, modeDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 15, marginTop: 3, fontFamily: type.body.fontFamily },
  helperText: { color: colors.textMuted, fontSize: 11, lineHeight: 16, fontFamily: type.body.fontFamily, marginTop: -spacing.xs, marginBottom: spacing.md }, subjectPills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }, subjectPill: { flexDirection: "row", alignItems: "center", gap: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.card }, subjectPillSelected: { backgroundColor: colors.tealDeep, borderColor: colors.tealDeep }, subjectPillText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily }, subjectPillTextSelected: { color: "#FFFFFF" },
  selectionSummary: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.tealTint, borderRadius: radii.lg, marginTop: spacing.xl, padding: spacing.md }, selectionText: { color: colors.tealDeep, fontSize: 11, fontFamily: type.bodyBold.fontFamily }, startButton: { flexDirection: "row", alignItems: "center", gap: spacing.xs, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.tealDeep }, startButtonText: { color: "#FFFFFF", fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  communityCard: { backgroundColor: colors.ink, borderRadius: 23, padding: 22, alignItems: "flex-start", overflow: "hidden" }, communityIcon: { width: 48, height: 48, borderRadius: radii.md, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }, communityTitle: { color: "#FFFFFF", fontSize: 19, fontFamily: type.h2.fontFamily, marginTop: spacing.md }, communityDescription: { color: "#D6E2E9", fontSize: 12, lineHeight: 18, marginTop: spacing.xs }, communityButton: { backgroundColor: "#FFFFFF", borderRadius: radii.pill, marginTop: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }, communityButtonText: { color: colors.ink, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  discussionRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border }, discussionIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, discussionTitle: { color: colors.text, fontSize: 13, fontFamily: type.bodySemibold.fontFamily }, discussionMessage: { color: colors.textMuted, fontSize: 11, marginTop: 3, fontFamily: type.body.fontFamily }, discussionTime: { color: colors.textFaint, fontSize: 9, fontFamily: type.body.fontFamily },
  messagePreview: { backgroundColor: colors.card, borderWidth: 1, borderColor: "#E9EDF2", borderRadius: 20, padding: 15, marginTop: 22, ...shadow.card }, messagePreviewTitle: { color: colors.text, fontSize: 14, fontFamily: type.h3.fontFamily }, messagePreviewHint: { color: colors.textMuted, fontSize: 10, marginTop: 3, fontFamily: type.body.fontFamily }, messageInputRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.md, gap: spacing.sm }, messageInput: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.paper, fontSize: 12 }, sendButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.tealDeep, alignItems: "center", justifyContent: "center" }, localMessage: { color: colors.text, fontSize: 11, lineHeight: 16, backgroundColor: colors.tealTint, borderRadius: radii.md, padding: spacing.sm, marginTop: spacing.sm, fontFamily: type.body.fontFamily },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 13, backgroundColor: colors.card, borderWidth: 1, borderColor: "#E9EDF2", borderRadius: 20, padding: 17, ...shadow.card }, profileAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, profileName: { color: colors.text, fontSize: 15, fontFamily: type.h3.fontFamily }, profileSubtitle: { color: colors.textMuted, fontSize: 10, marginTop: 3, fontFamily: type.body.fontFamily },
  statsRow: { flexDirection: "row", gap: 9, marginTop: 13 }, statCard: { flex: 1, backgroundColor: "#EAF5F0", borderRadius: 16, padding: 13, alignItems: "center", borderWidth: 1, borderColor: "#DDEDE5" }, statValue: { color: colors.tealDeep, fontSize: 22, fontFamily: type.h2.fontFamily }, statLabel: { color: colors.textMuted, fontSize: 9, marginTop: 2, fontFamily: type.bodySemibold.fontFamily },
  moreRow: { minHeight: 61, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: "#EDF0F4" }, moreIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, moreTitle: { flex: 1, color: colors.text, fontSize: 13, fontFamily: type.bodySemibold.fontFamily },
  signOutButton: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: spacing.sm, padding: spacing.lg, marginTop: spacing.lg }, signOutText: { color: colors.danger, fontSize: 12, fontFamily: type.bodySemibold.fontFamily },
  floatingAction: { position: "absolute", right: 20, bottom: 91, width: 58, height: 58, borderRadius: 29, backgroundColor: "transparent", overflow: "hidden", ...shadow.floating },
  bottomNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-around", minHeight: 76, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: "#E9EDF2", paddingHorizontal: 9, paddingTop: 7, paddingBottom: 3 },
  tabButton: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6, borderRadius: 15, marginHorizontal: 2 }, tabIconWrap: { position: "relative", width: 34, height: 29, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  tabLabel: { color: colors.textFaint, fontSize: 9, marginTop: 3, fontFamily: type.bodySemibold.fontFamily }, tabLabelActive: { color: colors.tealDeep, fontFamily: type.bodyBold.fontFamily }, activeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.tealDeep, marginTop: 3 }, chatDot: { position: "absolute", top: 1, right: 0, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.ember },

  welcomeEyebrow: { color: colors.tealDeep, fontSize: 8, letterSpacing: 1.2, fontFamily: type.bodyBold.fontFamily, marginBottom: 5 },
  notificationDot: { position: "absolute", top: 9, right: 10, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.ember, borderWidth: 1, borderColor: colors.card },
  promoButtonOuter: { alignSelf: "flex-start", marginTop: 16, zIndex: 2, borderRadius: radii.pill, overflow: "hidden" },
  promoPulse: { position: "absolute", right: -5, top: 48, zIndex: 0 },
  promoPulseCenter: { width: 58, height: 58, borderRadius: 29, backgroundColor: "rgba(255,255,255,0.10)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.16)" },
  simulatorEyebrowRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  simulatorEyebrow: { color: "#A9632C", fontSize: 8, letterSpacing: 1, fontFamily: type.bodyBold.fontFamily },
  simulatorEyebrowGreen: { color: "#087B4C" },
  quickLinkTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 13 },
  quickLinkDetail: { color: colors.textMuted, fontSize: 10, lineHeight: 15, marginTop: 3, fontFamily: type.body.fontFamily },
  eventTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  floatingGradient: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center" },
  tabButtonActive: { backgroundColor: "#E9F6F1" },
  tabIconWrapActive: { backgroundColor: "rgba(20,184,166,0.12)" },
});
