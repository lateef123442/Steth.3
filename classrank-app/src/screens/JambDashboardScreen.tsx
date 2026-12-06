import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { colors, radii, spacing, type, shadow } from "../theme/tokens";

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
  return <Pressable onPress={onPress} style={[styles.simulatorCard, jamb ? styles.jambSimulator : styles.generalSimulator]}>
    <View style={[styles.simulatorIcon, jamb ? styles.jambSimulatorIcon : styles.generalSimulatorIcon]}><Ionicons name={jamb ? "school-outline" : "desktop-outline"} size={31} color={jamb ? "#087B4C" : "#E87512"} /></View>
    <View style={styles.simulatorCopy}><Text style={[styles.simulatorTitle, jamb && styles.jambSimulatorTitle]}>{jamb ? "JAMB CBT Simulator" : "CBT Simulator"}</Text><Text style={styles.simulatorDescription}>{jamb ? "Practise UTME-style questions in a familiar CBT format." : "Create a practice session and get comfortable with computer-based tests."}</Text><View style={styles.cardLink}><Text style={[styles.cardLinkText, jamb && styles.cardLinkGreen]}>Explore simulator</Text><Ionicons name="arrow-forward" size={14} color={jamb ? "#087B4C" : "#B85D12"} /></View></View>
    {jamb && <><View pointerEvents="none" style={styles.ringOne} /><View pointerEvents="none" style={styles.ringTwo} /></>}
  </Pressable>;
}
function QuickLink({ title, icon, background, accent, onPress }: { title: string; icon: keyof typeof Ionicons.glyphMap; background: string; accent: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.quickLink, { backgroundColor: background }]}><Text style={styles.quickLinkTitle}>{title}</Text><View style={[styles.quickLinkIcon, { backgroundColor: accent }]}><Ionicons name={icon} size={23} color="#FFFFFF" /></View><Ionicons name="arrow-up-right" size={17} color={colors.textMuted} style={styles.quickArrow} /></Pressable>;
}
function EventCard({ item, onPress }: { item: (typeof EVENTS)[number]; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.eventCard}><View style={styles.eventDate}><Ionicons name="calendar" size={14} color="#B85D12" /><Text style={styles.eventDateText}>{item.day} {item.month}</Text></View><Text style={styles.eventTitle}>{item.title}</Text><Text style={styles.eventDetail}>{item.detail}</Text></Pressable>;
}

export default function JambDashboardScreen() {
  const navigation = useNavigation<NavigationProp<{ JambAuth: undefined }>>();
  const [activeTab, setActiveTab] = useState<TabKey>("Home");
  const [studyFocus, setStudyFocus] = useState("Past Questions");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(["Use of English", "Mathematics", "Biology", "Chemistry"]);
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessages, setChatMessages] = useState<string[]>(["Welcome to the JAMB study circle! Share a question or a study tip."]);
  const demoNotice = (name: string) => Alert.alert(name, "This is a front-end preview. This feature will be connected in a later phase; no data is being sent or saved.");
  const openStudy = (focus: string) => { setStudyFocus(focus); setActiveTab("Study"); };
  const toggleSubject = (subject: string) => setSelectedSubjects((current) => current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject]);

  const renderHome = () => <>
    <View style={styles.welcomeRow}><View style={styles.welcomeCopy}><Text style={styles.welcomeTitle}>Hello, A+ 🤩🤩</Text><Text style={styles.welcomeSubtitle}>Your JAMB journey, one step at a time.</Text></View><Pressable onPress={() => demoNotice("Notifications")} style={styles.headerIcon}><Ionicons name="notifications-outline" size={22} color={colors.ink} /></Pressable><Pressable onPress={() => setActiveTab("More")} style={styles.avatar}><Ionicons name="person" size={20} color={colors.textMuted} /></Pressable></View>
    <View style={styles.promoBanner}><View style={styles.promoBadge}><Ionicons name="sparkles" size={13} color="#D7F8ED" /><Text style={styles.promoBadgeText}>STETH JAMB PREP</Text></View><Text style={styles.promoTitle}>Small steps. Better scores.</Text><Text style={styles.promoDescription}>Practise, learn and track your preparation in one place.</Text><Pressable onPress={() => setActiveTab("Test")} style={styles.promoButton}><Text style={styles.promoButtonText}>Start practising</Text><Ionicons name="arrow-forward" size={15} color={colors.ink} /></Pressable><View style={styles.promoCircleOne} /><View style={styles.promoCircleTwo} /></View>
    <SectionTitle title="CBT Simulators" action="View all" onAction={() => setActiveTab("Test")} /><SimulatorCard onPress={() => setActiveTab("Test")} /><SimulatorCard jamb onPress={() => setActiveTab("Test")} />
    <SectionTitle title="Quick Links" action="Explore" onAction={() => setActiveTab("Study")} /><View style={styles.quickGrid}>
      <QuickLink title="Study Past
Questions" icon="timer-outline" background="#E8F5E9" accent="#13863B" onPress={() => openStudy("Past Questions")} />
      <QuickLink title="MySchool
Store" icon="bag-handle-outline" background="#E4F3EB" accent="#6A9E00" onPress={() => demoNotice("MySchool Store")} />
      <QuickLink title="Topic Video
Lessons" icon="play-circle-outline" background="#F1F7E8" accent="#B95AE5" onPress={() => openStudy("Video Lessons")} />
      <QuickLink title="Novels" icon="book-outline" background="#EAF1FB" accent="#A34DE4" onPress={() => openStudy("Novels")} />
    </View>
    <SectionTitle title="Upcoming Events" action="View all" onAction={() => demoNotice("Upcoming events")} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>{EVENTS.map((item) => <EventCard key={item.day} item={item} onPress={() => demoNotice(item.title)} />)}</ScrollView>
    <SectionTitle title="News & Updates" action="View all" onAction={() => demoNotice("JAMB updates")} />{NEWS.map((item) => <Pressable key={item.title} onPress={() => demoNotice(item.title)} style={styles.newsCard}><View style={styles.newsCopy}><Text style={styles.newsTag}>{item.tag}</Text><Text style={styles.newsTitle}>{item.title}</Text><Text style={styles.newsDate}>{item.date}  ·  Sample update</Text></View><View style={[styles.newsIcon, { backgroundColor: item.tint }]}><Ionicons name={item.icon} size={26} color={colors.ink} /></View></Pressable>)}
    <Text style={styles.sampleNote}>Events and news shown here are sample interface content.</Text>
  </>;

  const renderStudy = () => <>
    <PageHeader eyebrow="YOUR LEARNING SPACE" title="Study Hub" description="Find the resources you need and keep your preparation moving." />
    <View style={styles.studyProgressCard}><View style={styles.progressIcon}><Ionicons name="book" size={22} color="#FFFFFF" /></View><View style={{ flex: 1 }}><Text style={styles.progressTitle}>Your study plan</Text><Text style={styles.progressDescription}>Your learning progress will appear here.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.textMuted} /></View>
    <SectionTitle title="Study resources" /><View style={styles.studyChips}>{["Past Questions", "Video Lessons", "Novels"].map((item) => <Pressable key={item} onPress={() => setStudyFocus(item)} style={[styles.studyChip, studyFocus === item && styles.studyChipActive]}><Text style={[styles.studyChipText, studyFocus === item && styles.studyChipTextActive]}>{item}</Text></Pressable>)}</View>
    <View style={styles.studyFeatureCard}><View style={styles.studyFeatureIcon}><Ionicons name={studyFocus === "Video Lessons" ? "play" : studyFocus === "Novels" ? "book" : "documents"} size={25} color="#FFFFFF" /></View><Text style={styles.studyFeatureTitle}>{studyFocus}</Text><Text style={styles.studyFeatureDescription}>{studyFocus === "Past Questions" ? "Practise with subject-based questions and review your answers." : studyFocus === "Video Lessons" ? "Learn difficult topics with short, focused lesson videos." : "Browse recommended reading materials for your preparation."}</Text><Pressable onPress={() => demoNotice(studyFocus)} style={styles.outlineButton}><Text style={styles.outlineButtonText}>Open {studyFocus.toLowerCase()}</Text><Ionicons name="arrow-forward" size={15} color={colors.tealDeep} /></Pressable></View>
    <SectionTitle title="Your UTME subjects" /><View style={styles.subjectGrid}>{SUBJECTS.slice(0, 6).map((subject, index) => <Pressable key={subject} onPress={() => demoNotice(subject)} style={styles.subjectCard}><View style={[styles.subjectDot, { backgroundColor: ["#E4F4E9", "#F0EAFB", "#FFF1E3", "#E7F1FC", "#F9EAF0", "#EBF4F4"][index] }]}><Ionicons name="book-outline" size={19} color={colors.ink} /></View><Text style={styles.subjectName}>{subject}</Text><Ionicons name="chevron-forward" size={16} color={colors.textFaint} /></Pressable>)}</View>
  </>;

  const renderTest = () => <>
    <PageHeader eyebrow="PRACTISE WITH CONFIDENCE" title="Test Centre" description="Choose how you want to practise today." />
    <SimulatorCard jamb onPress={() => demoNotice("JAMB CBT Simulator")} /><SectionTitle title="Choose a practice mode" />
    <View style={styles.modeGrid}>{[
      { title: "Quick Practice", detail: "A short set of questions", icon: "flash-outline" as const, tint: "#E8F5E9" },
      { title: "Timed Practice", detail: "Work against the clock", icon: "timer-outline" as const, tint: "#FFF1E3" },
      { title: "Full Mock Exam", detail: "Try a complete test", icon: "clipboard-outline" as const, tint: "#EAF1FB" },
      { title: "Past Questions", detail: "Practice by subject", icon: "documents-outline" as const, tint: "#F1EAFB" },
    ].map((item) => <Pressable key={item.title} onPress={() => demoNotice(item.title)} style={styles.modeCard}><View style={[styles.modeIcon, { backgroundColor: item.tint }]}><Ionicons name={item.icon} size={21} color={colors.ink} /></View><Text style={styles.modeTitle}>{item.title}</Text><Text style={styles.modeDescription}>{item.detail}</Text></Pressable>)}</View>
    <SectionTitle title="Select your subjects" /><Text style={styles.helperText}>Choose the subjects you want included in your practice preview.</Text>
    <View style={styles.subjectPills}>{SUBJECTS.map((subject) => { const selected = selectedSubjects.includes(subject); return <Pressable key={subject} onPress={() => toggleSubject(subject)} style={[styles.subjectPill, selected && styles.subjectPillSelected]}><Ionicons name={selected ? "checkmark-circle" : "ellipse-outline"} size={15} color={selected ? "#FFFFFF" : colors.textMuted} /><Text style={[styles.subjectPillText, selected && styles.subjectPillTextSelected]}>{subject}</Text></Pressable>; })}</View>
    <View style={styles.selectionSummary}><Text style={styles.selectionText}>{selectedSubjects.length} subject{selectedSubjects.length === 1 ? "" : "s"} selected</Text><Pressable onPress={() => demoNotice("Practice session")} style={styles.startButton}><Text style={styles.startButtonText}>Start practice</Text><Ionicons name="arrow-forward" size={16} color="#FFFFFF" /></Pressable></View>
    <Text style={styles.sampleNote}>Practice sessions are visual previews only; questions and scoring are not connected yet.</Text>
  </>;

  const renderChat = () => <>
    <PageHeader eyebrow="LEARN TOGETHER" title="Study Circle" description="A space to share ideas, ask questions and stay motivated." />
    <View style={styles.communityCard}><View style={styles.communityIcon}><Ionicons name="people" size={26} color="#FFFFFF" /></View><Text style={styles.communityTitle}>Your JAMB community</Text><Text style={styles.communityDescription}>Connect with other candidates preparing for the same goal.</Text><Pressable onPress={() => demoNotice("Study groups")} style={styles.communityButton}><Text style={styles.communityButtonText}>Explore study groups</Text></Pressable></View>
    <SectionTitle title="Recent discussions" action="See all" onAction={() => demoNotice("Discussions")} />
    {[{ name: "Use of English", msg: "Any tips for comprehension questions?", time: "Just now", icon: "chatbubble-ellipses-outline" as const }, { name: "Biology study circle", msg: "Today’s topic: Cell structure", time: "Yesterday", icon: "leaf-outline" as const }, { name: "Maths practice", msg: "Working through simultaneous equations", time: "2 days ago", icon: "calculator-outline" as const }].map((chat) => <Pressable key={chat.name} onPress={() => demoNotice(chat.name)} style={styles.discussionRow}><View style={styles.discussionIcon}><Ionicons name={chat.icon} size={20} color={colors.tealDeep} /></View><View style={{ flex: 1 }}><Text style={styles.discussionTitle}>{chat.name}</Text><Text style={styles.discussionMessage}>{chat.msg}</Text></View><Text style={styles.discussionTime}>{chat.time}</Text></Pressable>)}
    <View style={styles.messagePreview}><Text style={styles.messagePreviewTitle}>Try the message box</Text><Text style={styles.messagePreviewHint}>Messages stay on this screen during this demo only.</Text><View style={styles.messageInputRow}><TextInput value={chatDraft} onChangeText={setChatDraft} placeholder="Write a study note..." placeholderTextColor={colors.textFaint} style={styles.messageInput} /><Pressable onPress={() => { if (!chatDraft.trim()) return; setChatMessages((items) => [...items, chatDraft.trim()]); setChatDraft(""); }} style={styles.sendButton}><Ionicons name="send" color="#FFFFFF" size={17} /></Pressable></View>{chatMessages.map((message, i) => <Text key={`${i}-${message}`} style={styles.localMessage}>{message}</Text>)}</View>
  </>;

  const renderMore = () => <>
    <PageHeader eyebrow="YOUR ACCOUNT" title="More" description="Your JAMB Prep space and preferences." />
    <View style={styles.profileCard}><View style={styles.profileAvatar}><Ionicons name="person" size={27} color={colors.tealDeep} /></View><View style={{ flex: 1 }}><Text style={styles.profileName}>JAMB Candidate</Text><Text style={styles.profileSubtitle}>Preview account · Not signed in</Text></View><Ionicons name="chevron-forward" size={18} color={colors.textMuted} /></View>
    <View style={styles.statsRow}><View style={styles.statCard}><Text style={styles.statValue}>0</Text><Text style={styles.statLabel}>Tests taken</Text></View><View style={styles.statCard}><Text style={styles.statValue}>0</Text><Text style={styles.statLabel}>Study days</Text></View><View style={styles.statCard}><Text style={styles.statValue}>—</Text><Text style={styles.statLabel}>Best score</Text></View></View>
    <SectionTitle title="Your space" />{[
      { title: "Saved questions", icon: "bookmark-outline" as const }, { title: "Study timetable", icon: "calendar-outline" as const }, { title: "Notifications", icon: "notifications-outline" as const }, { title: "Help and support", icon: "help-circle-outline" as const }, { title: "Settings", icon: "settings-outline" as const },
    ].map((item) => <Pressable key={item.title} onPress={() => demoNotice(item.title)} style={styles.moreRow}><View style={styles.moreIcon}><Ionicons name={item.icon} size={19} color={colors.tealDeep} /></View><Text style={styles.moreTitle}>{item.title}</Text><Ionicons name="chevron-forward" size={17} color={colors.textFaint} /></Pressable>)}
    <Pressable onPress={() => navigation.goBack()} style={styles.signOutButton}><Ionicons name="log-out-outline" size={17} color={colors.danger} /><Text style={styles.signOutText}>Back to JAMB access</Text></Pressable>
  </>;

  const renderActiveScreen = () => activeTab === "Study" ? renderStudy() : activeTab === "Test" ? renderTest() : activeTab === "Chat" ? renderChat() : activeTab === "More" ? renderMore() : renderHome();
  const tabs: { key: TabKey; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "Home", icon: "home-outline", activeIcon: "home" }, { key: "Study", icon: "book-outline", activeIcon: "book" }, { key: "Test", icon: "checkbox-outline", activeIcon: "checkbox" }, { key: "Chat", icon: "chatbubbles-outline", activeIcon: "chatbubbles" }, { key: "More", icon: "person-outline", activeIcon: "person" },
  ];
  return <SafeAreaView style={styles.safe} edges={["top", "bottom"]}><View style={styles.flex}>
    <ScrollView key={activeTab} showsVerticalScrollIndicator={false} contentContainerStyle={styles.screenContent}>{renderActiveScreen()}</ScrollView>
    {activeTab === "Home" && <Pressable onPress={() => setActiveTab("Test")} style={styles.floatingAction}><Ionicons name="add" size={31} color={colors.tealDeep} /></Pressable>}
    <View style={styles.bottomNav}>{tabs.map((tab) => { const active = activeTab === tab.key; return <Pressable key={tab.key} onPress={() => setActiveTab(tab.key)} style={styles.tabButton} accessibilityRole="button" accessibilityState={{ selected: active }}><View style={styles.tabIconWrap}><Ionicons name={active ? tab.activeIcon : tab.icon} size={23} color={active ? colors.tealDeep : colors.textFaint} />{tab.key === "Chat" && <View style={styles.chatDot} />}</View><Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.key}</Text>{active && <View style={styles.activeDot} />}</Pressable>; })}</View>
  </View></SafeAreaView>;
}


const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: colors.paper },
  screenContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 112 },
  welcomeRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing.lg }, welcomeCopy: { flex: 1 },
  welcomeTitle: { color: colors.text, fontSize: 25, lineHeight: 32, fontFamily: type.h1.fontFamily },
  welcomeSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 3, fontFamily: type.body.fontFamily },
  headerIcon: { width: 45, height: 45, borderRadius: 23, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", marginLeft: spacing.sm },
  avatar: { width: 45, height: 45, borderRadius: 23, backgroundColor: "#EEF0F2", alignItems: "center", justifyContent: "center", marginLeft: spacing.sm },
  promoBanner: { backgroundColor: colors.ink, borderRadius: radii.xl, padding: spacing.xl, marginBottom: spacing.xl, overflow: "hidden" },
  promoBadge: { flexDirection: "row", alignItems: "center", gap: spacing.xs, alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  promoBadgeText: { color: "#D7F8ED", fontSize: 9, letterSpacing: 1.1, fontFamily: type.bodyBold.fontFamily },
  promoTitle: { color: "#FFFFFF", fontSize: 25, lineHeight: 31, marginTop: spacing.md, fontFamily: type.h1.fontFamily, maxWidth: 250 },
  promoDescription: { color: "#D6E2E9", fontSize: 12, lineHeight: 18, marginTop: spacing.xs, maxWidth: 255, fontFamily: type.body.fontFamily },
  promoButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: spacing.sm, backgroundColor: "#FFFFFF", borderRadius: radii.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, marginTop: spacing.lg },
  promoButtonText: { color: colors.ink, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  promoCircleOne: { position: "absolute", width: 175, height: 175, borderRadius: 88, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", right: -65, top: -55 },
  promoCircleTwo: { position: "absolute", width: 125, height: 125, borderRadius: 63, borderWidth: 1, borderColor: "rgba(255,255,255,0.10)", right: -38, top: -28 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.xl, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 17, fontFamily: type.h3.fontFamily }, sectionAction: { color: colors.tealDeep, fontSize: 12, fontFamily: type.bodySemibold.fontFamily },
  simulatorCard: { minHeight: 124, borderRadius: radii.xl, padding: spacing.md, flexDirection: "row", alignItems: "center", marginBottom: spacing.md, borderWidth: 1, overflow: "hidden" },
  generalSimulator: { backgroundColor: "#FFF8EF", borderColor: "#F3E6CF" }, jambSimulator: { backgroundColor: "#E6F4E8", borderColor: "#D0E9D7" },
  simulatorIcon: { width: 82, height: 82, borderRadius: 41, alignItems: "center", justifyContent: "center", marginRight: spacing.md },
  generalSimulatorIcon: { backgroundColor: "#FFE4C4" }, jambSimulatorIcon: { backgroundColor: "#CBE8D2" }, simulatorCopy: { flex: 1, zIndex: 1 },
  simulatorTitle: { color: "#714315", fontSize: 16, fontFamily: type.h3.fontFamily }, jambSimulatorTitle: { color: "#075E3A" },
  simulatorDescription: { color: colors.textMuted, fontSize: 11, lineHeight: 16, marginTop: spacing.xs, fontFamily: type.body.fontFamily },
  cardLink: { flexDirection: "row", alignItems: "center", gap: spacing.xs, marginTop: spacing.sm }, cardLinkText: { color: "#B85D12", fontSize: 11, fontFamily: type.bodyBold.fontFamily }, cardLinkGreen: { color: "#087B4C" },
  ringOne: { position: "absolute", width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: "rgba(15,125,72,0.10)", left: -95, top: -42 }, ringTwo: { position: "absolute", width: 165, height: 165, borderRadius: 83, borderWidth: 1, borderColor: "rgba(15,125,72,0.10)", left: -66, top: -14 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.md },
  quickLink: { width: "48.4%", height: 151, borderRadius: radii.xl, padding: spacing.md, justifyContent: "space-between", overflow: "hidden" },
  quickLinkTitle: { color: colors.text, fontSize: 15, lineHeight: 21, textAlign: "center", fontFamily: type.h3.fontFamily, marginTop: spacing.md },
  quickLinkIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: spacing.sm }, quickArrow: { position: "absolute", top: spacing.sm, right: spacing.sm },
  horizontalList: { paddingRight: spacing.lg, gap: spacing.md }, eventCard: { width: 255, minHeight: 165, backgroundColor: colors.card, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg },
  eventDate: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper },
  eventDateText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodyBold.fontFamily }, eventTitle: { color: colors.text, fontSize: 15, lineHeight: 21, marginTop: spacing.lg, fontFamily: type.h3.fontFamily }, eventDetail: { color: colors.textMuted, fontSize: 11, lineHeight: 16, marginTop: spacing.xs, fontFamily: type.body.fontFamily },
  newsCard: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.md, minHeight: 112 },
  newsCopy: { flex: 1, paddingRight: spacing.md }, newsTag: { color: colors.textMuted, fontSize: 10, letterSpacing: 0.7, fontFamily: type.bodySemibold.fontFamily },
  newsTitle: { color: colors.text, fontSize: 14, lineHeight: 19, fontFamily: type.h3.fontFamily, marginTop: spacing.xs }, newsDate: { color: colors.textMuted, fontSize: 10, marginTop: spacing.sm, fontFamily: type.body.fontFamily },
  newsIcon: { width: 75, height: 75, borderRadius: radii.md, alignItems: "center", justifyContent: "center" },
  sampleNote: { textAlign: "center", color: colors.textFaint, fontSize: 10, lineHeight: 15, marginTop: spacing.sm, marginBottom: spacing.md, fontFamily: type.body.fontFamily },
  pageHeader: { marginTop: spacing.sm, marginBottom: spacing.lg }, pageEyebrow: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1.5, fontFamily: type.bodyBold.fontFamily },
  pageTitle: { color: colors.text, fontSize: 28, lineHeight: 34, marginTop: spacing.xs, fontFamily: type.h1.fontFamily }, pageDescription: { color: colors.textMuted, fontSize: 13, lineHeight: 19, marginTop: spacing.xs, fontFamily: type.body.fontFamily },

  studyProgressCard: { flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: colors.ink, padding: spacing.lg, borderRadius: radii.lg },
  progressIcon: { width: 44, height: 44, borderRadius: radii.md, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }, progressTitle: { color: "#FFFFFF", fontSize: 14, fontFamily: type.h3.fontFamily }, progressDescription: { color: "#D4E0E8", fontSize: 11, marginTop: 3, fontFamily: type.body.fontFamily },
  studyChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.md }, studyChip: { borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }, studyChipActive: { backgroundColor: colors.tealDeep, borderColor: colors.tealDeep }, studyChipText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily }, studyChipTextActive: { color: "#FFFFFF" },
  studyFeatureCard: { borderRadius: radii.lg, backgroundColor: "#E9F4EA", padding: spacing.lg, marginBottom: spacing.md }, studyFeatureIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.tealDeep, alignItems: "center", justifyContent: "center" }, studyFeatureTitle: { color: colors.ink, fontSize: 17, marginTop: spacing.md, fontFamily: type.h3.fontFamily }, studyFeatureDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: spacing.xs, fontFamily: type.body.fontFamily },
  outlineButton: { flexDirection: "row", alignItems: "center", gap: spacing.sm, alignSelf: "flex-start", marginTop: spacing.md, borderWidth: 1, borderColor: "#B8DCC4", backgroundColor: "rgba(255,255,255,0.65)", borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }, outlineButtonText: { color: colors.tealDeep, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  subjectGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.sm }, subjectCard: { width: "48.5%", minHeight: 64, flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing.sm, gap: spacing.sm }, subjectDot: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" }, subjectName: { flex: 1, color: colors.text, fontSize: 11, fontFamily: type.bodySemibold.fontFamily },
  modeGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.md }, modeCard: { width: "48.5%", minHeight: 124, padding: spacing.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg }, modeIcon: { width: 40, height: 40, borderRadius: radii.md, alignItems: "center", justifyContent: "center" }, modeTitle: { color: colors.text, fontSize: 13, fontFamily: type.h3.fontFamily, marginTop: spacing.sm }, modeDescription: { color: colors.textMuted, fontSize: 10, lineHeight: 15, marginTop: 3, fontFamily: type.body.fontFamily },
  helperText: { color: colors.textMuted, fontSize: 11, lineHeight: 16, fontFamily: type.body.fontFamily, marginTop: -spacing.xs, marginBottom: spacing.md }, subjectPills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }, subjectPill: { flexDirection: "row", alignItems: "center", gap: spacing.xs, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.card }, subjectPillSelected: { backgroundColor: colors.tealDeep, borderColor: colors.tealDeep }, subjectPillText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily }, subjectPillTextSelected: { color: "#FFFFFF" },
  selectionSummary: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.tealTint, borderRadius: radii.lg, marginTop: spacing.xl, padding: spacing.md }, selectionText: { color: colors.tealDeep, fontSize: 11, fontFamily: type.bodyBold.fontFamily }, startButton: { flexDirection: "row", alignItems: "center", gap: spacing.xs, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.tealDeep }, startButtonText: { color: "#FFFFFF", fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  communityCard: { backgroundColor: colors.ink, borderRadius: radii.xl, padding: spacing.xl, alignItems: "flex-start" }, communityIcon: { width: 48, height: 48, borderRadius: radii.md, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }, communityTitle: { color: "#FFFFFF", fontSize: 19, fontFamily: type.h2.fontFamily, marginTop: spacing.md }, communityDescription: { color: "#D6E2E9", fontSize: 12, lineHeight: 18, marginTop: spacing.xs }, communityButton: { backgroundColor: "#FFFFFF", borderRadius: radii.pill, marginTop: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }, communityButtonText: { color: colors.ink, fontSize: 11, fontFamily: type.bodyBold.fontFamily },
  discussionRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border }, discussionIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, discussionTitle: { color: colors.text, fontSize: 13, fontFamily: type.bodySemibold.fontFamily }, discussionMessage: { color: colors.textMuted, fontSize: 11, marginTop: 3, fontFamily: type.body.fontFamily }, discussionTime: { color: colors.textFaint, fontSize: 9, fontFamily: type.body.fontFamily },
  messagePreview: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, marginTop: spacing.xl }, messagePreviewTitle: { color: colors.text, fontSize: 14, fontFamily: type.h3.fontFamily }, messagePreviewHint: { color: colors.textMuted, fontSize: 10, marginTop: 3, fontFamily: type.body.fontFamily }, messageInputRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.md, gap: spacing.sm }, messageInput: { flex: 1, minHeight: 44, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.paper, fontSize: 12 }, sendButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.tealDeep, alignItems: "center", justifyContent: "center" }, localMessage: { color: colors.text, fontSize: 11, lineHeight: 16, backgroundColor: colors.tealTint, borderRadius: radii.md, padding: spacing.sm, marginTop: spacing.sm, fontFamily: type.body.fontFamily },
  profileCard: { flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg }, profileAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, profileName: { color: colors.text, fontSize: 15, fontFamily: type.h3.fontFamily }, profileSubtitle: { color: colors.textMuted, fontSize: 10, marginTop: 3, fontFamily: type.body.fontFamily },
  statsRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md }, statCard: { flex: 1, backgroundColor: colors.tealTint, borderRadius: radii.md, padding: spacing.md, alignItems: "center" }, statValue: { color: colors.tealDeep, fontSize: 22, fontFamily: type.h2.fontFamily }, statLabel: { color: colors.textMuted, fontSize: 9, marginTop: 2, fontFamily: type.bodySemibold.fontFamily },
  moreRow: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border }, moreIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.tealTint, alignItems: "center", justifyContent: "center" }, moreTitle: { flex: 1, color: colors.text, fontSize: 13, fontFamily: type.bodySemibold.fontFamily },
  signOutButton: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: spacing.sm, padding: spacing.lg, marginTop: spacing.lg }, signOutText: { color: colors.danger, fontSize: 12, fontFamily: type.bodySemibold.fontFamily },
  floatingAction: { position: "absolute", right: spacing.xl, bottom: 88, width: 58, height: 58, borderRadius: 29, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", ...shadow.floating },
  bottomNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-around", minHeight: 70, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: spacing.xs, paddingTop: spacing.xs },
  tabButton: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: spacing.xs }, tabIconWrap: { position: "relative", width: 31, height: 28, alignItems: "center", justifyContent: "center" },
  tabLabel: { color: colors.textFaint, fontSize: 10, marginTop: 2, fontFamily: type.bodySemibold.fontFamily }, tabLabelActive: { color: colors.tealDeep }, activeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.tealDeep, marginTop: 3 }, chatDot: { position: "absolute", top: 1, right: 0, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.ember },
});
