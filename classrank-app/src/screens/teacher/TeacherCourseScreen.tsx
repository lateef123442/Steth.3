import React, { useCallback, useEffect, useState } from "react";
import { View, Text, Alert } from "react-native";
import { colors, spacing } from "../../theme/tokens";
import PressableScale from "../../components/animated/PressableScale";
import { Back, Btn, Card, Chip, Field, Label, Muted, Tag, YearTag, s, ListSkeleton } from "../../components/study/ui";
import { Screen, ChipRow } from "../../components/responsive";
import { fetchCourseContent, fetchCourseStats, CourseStats, postCourseEvent, deleteCourseContent, deleteCourse, fetchStaffCourses, removeCourseFiles, fetchCourseThumbnail, changeCourseThumbnail, removeCourseThumbnail, updateCourseDetails } from "../../lib/courseApi";
import { CourseBundle } from "../../lib/studyCourseSync";
import TeacherExamsPanel from "./TeacherExamsPanel";
import TeacherTopicsPanel from "./TeacherTopicsPanel";
import TeacherInsightsPanel from "./TeacherInsightsPanel";
import QuestionManager from "./QuestionManager";
import CourseSharingPanel from "./CourseSharingPanel";
import CourseLiveClassesPanel from "./CourseLiveClassesPanel";
import CourseThumb from "../../components/CourseThumb";

type Tab = "Topics" | "Daily quiz" | "Tests & exams" | "Live classes" | "Sharing" | "Overview" | "Updates";
const TABS: Tab[] = ["Topics", "Daily quiz", "Tests & exams", "Live classes", "Sharing", "Overview", "Updates"];
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v).getTime());

/** Everything a teacher manages for ONE course (its department and year are fixed when it is created). */
export default function TeacherCourseScreen({ navigation, route }: any) {
  const { courseId } = route.params as { courseId: string };
  const [tab, setTab] = useState<Tab>("Topics");
  const [bundle, setBundle] = useState<CourseBundle | null>(null);
  const [stats, setStats] = useState<CourseStats | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [thumb, setThumb] = useState<string | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [editCode, setEditCode] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [eKind, setEKind] = useState<"announcement" | "exam">("announcement"), [eTitle, setETitle] = useState(""), [eBody, setEBody] = useState(""), [eDate, setEDate] = useState("");

  const load = useCallback(async () => {
    try {
      const [b, st, list] = await Promise.all([fetchCourseContent(courseId), fetchCourseStats(courseId), fetchStaffCourses()]);
      setBundle(b); setStats(st); setJoinCode(list.find((c) => c.id === courseId)?.join_code ?? ""); setError(null);
      setThumb(list.find((c) => c.id === courseId)?.thumbnail_path ?? (await fetchCourseThumbnail(courseId)));
    } catch (e: any) { setError(e?.message ?? "Couldn't load this course."); }
  }, [courseId]);
  useEffect(() => { load(); }, [load]);

  const beginEditDetails = () => {
    if (!bundle) return;
    setEditCode(bundle.course.code ?? "");
    setEditTitle(bundle.course.title ?? "");
    setEditingDetails(true);
  };
  const saveDetails = async () => {
    if (busy) return;
    if (editCode.trim().length < 2 || editCode.trim().length > 20) return Alert.alert("Course code", "Enter a course code between 2 and 20 characters.");
    if (editTitle.trim().length < 2 || editTitle.trim().length > 120) return Alert.alert("Course name", "Enter a course name between 2 and 120 characters.");
    setBusy(true);
    try {
      await updateCourseDetails(courseId, editCode.trim(), editTitle.trim());
      setEditingDetails(false);
      await load();
      Alert.alert("Course updated", "The course details have been saved.");
    } catch (e: any) {
      Alert.alert("Couldn't update course", e?.message ?? "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const saveEvent = async () => {
    if (busy) return;
    if (eKind === "exam" && !isDate(eDate)) return Alert.alert("Date", "Use YYYY-MM-DD, e.g. 2026-12-05.");
    setBusy(true);
    try { await postCourseEvent({ courseId, kind: eKind, title: eTitle, body: eBody, eventDate: eKind === "exam" ? eDate : null }); setETitle(""); setEBody(""); setEDate(""); await load(); }
    catch (e: any) { Alert.alert("Couldn't post", e?.message ?? "Try again."); } finally { setBusy(false); }
  };
  const delEvent = (id: string) => Alert.alert("Delete?", "This can't be undone.", [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: async () => { try { await deleteCourseContent("event", id); await load(); } catch (e: any) { Alert.alert("Couldn't delete", e?.message ?? "Try again."); } } }]);
  const pickThumb = async () => {
    if (busy) return;
    setBusy(true);
    try { const p = await changeCourseThumbnail(courseId, thumb); if (p) setThumb(p); }
    catch (e: any) { Alert.alert("Couldn't add the picture", e?.message ?? "Try again."); } finally { setBusy(false); }
  };
  const dropThumb = () => Alert.alert("Remove the course picture?", "Students will see the course without a picture.", [
    { text: "Cancel", style: "cancel" },
    { text: "Remove", style: "destructive", onPress: async () => { try { await removeCourseThumbnail(courseId, thumb); setThumb(null); } catch (e: any) { Alert.alert("Couldn't remove it", e?.message ?? "Try again."); } } },
  ]);
  const removeCourse = () => Alert.alert("Delete this course?", "Students lose access to its content. Everything they've already copied into their own study space stays with them.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete course", style: "destructive", onPress: async () => { try { await removeCourseFiles(courseId); if (thumb) await removeCourseThumbnail(courseId, thumb).catch(() => {}); await deleteCourse(courseId); navigation.goBack(); } catch (e: any) { Alert.alert("Couldn't delete", e?.message ?? "Try again."); } } },
  ]);

  if (error && !bundle) return <Screen><Back onPress={() => navigation.goBack()} /><Text style={s.h1}>Course unavailable</Text><Muted style={{ marginTop: 8 }}>{error}</Muted><Btn label="Try again" onPress={load} /></Screen>;
  if (!bundle || !stats) return <Screen><Back onPress={() => navigation.goBack()} /><ListSkeleton /></Screen>;

  const c = bundle.course;
  const assessmentBank = bundle.questions.filter((q) => (q.purpose ?? "practice") === "assessment");

  return (
    <Screen wide>
      <Back onPress={() => navigation.goBack()} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, flexWrap: "wrap" }}>
        <Text style={s.h1}>{c.code}</Text>
        {c.year != null && <YearTag year={c.year} />}
      </View>
      <Muted>{c.title}{c.department ? ` · ${c.department}` : ""}</Muted>
      {!editingDetails ? (
        <View style={{ alignSelf: "flex-start", marginTop: spacing.xs }}>
          <PressableScale onPress={beginEditDetails} accessibilityRole="button" accessibilityLabel="Edit course details">
            <Text style={[s.muted, { color: colors.teal, fontWeight: "700" }]}>Edit course details</Text>
          </PressableScale>
        </View>
      ) : (
        <Card style={{ marginTop: spacing.sm }}>
          <Text style={s.h3}>Edit course details</Text>
          <Label>COURSE CODE</Label>
          <Field value={editCode} onChangeText={setEditCode} placeholder="Course code" autoCapitalize="characters" />
          <Label>COURSE NAME</Label>
          <Field value={editTitle} onChangeText={setEditTitle} placeholder="Course name" />
          <View style={[s.row, { marginTop: spacing.sm }]}>
            <Btn label={busy ? "Saving…" : "Save changes"} disabled={busy} onPress={saveDetails} />
            <Btn ghost label="Cancel" disabled={busy} onPress={() => setEditingDetails(false)} />
          </View>
          <Muted>Department and year remain unchanged so existing student access and sharing are not unexpectedly altered.</Muted>
        </Card>
      )}
      <View style={{ marginTop: spacing.sm }}>
        <CourseThumb path={thumb} height={150} />
        <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
          <PressableScale onPress={pickThumb} accessibilityRole="button" accessibilityLabel={thumb ? "Change course picture" : "Add course picture"}>
            <Text style={[s.muted, { color: colors.teal, fontWeight: "700" }]}>{thumb ? "Change picture" : "+ Add a course picture (optional)"}</Text>
          </PressableScale>
          {!!thumb && <PressableScale onPress={dropThumb} accessibilityRole="button" accessibilityLabel="Remove course picture"><Text style={[s.muted, { color: colors.danger, fontWeight: "700" }]}>Remove</Text></PressableScale>}
        </View>
      </View>
      <Muted style={{ marginTop: 2 }}>Visible automatically to {c.department ?? "department"} {c.year != null ? `Year ${c.year}` : ""} students (use the Sharing tab to open it to other departments or years){joinCode ? ` · join code ${joinCode} (for cross-listing)` : ""}</Muted>

      <ChipRow>{TABS.map((t) => <Chip key={t} label={t} on={tab === t} onPress={() => setTab(t)} />)}</ChipRow>

      <View style={{ maxWidth: tab === "Overview" ? undefined : 760 }}>
        {tab === "Topics" && <TeacherTopicsPanel courseId={courseId} bundle={bundle} onChanged={load} />}

        {tab === "Daily quiz" && <QuestionManager courseId={courseId} bundle={bundle} purpose="daily" topics={bundle.topics ?? []} onChanged={load} />}

        {tab === "Tests & exams" && (
          <>
            <Text style={s.h2}>Practicals, tests & exams</Text>
            <Muted style={{ marginTop: 2 }}>Timed, one attempt per student, graded on the server. A student's first score is their score, and it counts towards the ranking.</Muted>
            <TeacherExamsPanel courseId={courseId} questions={assessmentBank} onChanged={load} />
            <Label>QUESTION BANK</Label>
            <QuestionManager courseId={courseId} bundle={bundle} purpose="assessment" topics={bundle.topics ?? []} onChanged={load} />
          </>
        )}

        {tab === "Live classes" && <CourseLiveClassesPanel courseId={courseId} />}

        {tab === "Sharing" && <CourseSharingPanel courseId={courseId} courseCode={c.code} homeDepartment={c.department} homeYear={c.year} />}

        {tab === "Overview" && <TeacherInsightsPanel courseId={courseId} stats={stats} onDelete={removeCourse} />}

        {tab === "Updates" && (
          <>
            <Muted>Post announcements and exam dates. Students see announcements on the course page. Phone alerts go to students with Class announcements & replies enabled once push delivery is configured. Exam dates feed into their planners.</Muted>
            {bundle.events.map((e) => (
              <Card key={e.id} style={{ flexDirection: "row", alignItems: "center", marginTop: spacing.sm }}>
                <View style={{ flex: 1 }}><Text style={s.h3}>{e.title}</Text><Muted>{e.event_date ?? ""}{e.body ? ` ${e.body}` : ""}</Muted></View>
                <PressableScale onPress={() => delEvent(e.id)} style={{ padding: spacing.sm }}><Text style={s.muted}>Delete</Text></PressableScale>
              </Card>
            ))}
            <Label>NEW UPDATE</Label>
            <ChipRow>{(["announcement", "exam"] as const).map((k) => <Chip key={k} label={k} on={eKind === k} onPress={() => setEKind(k)} />)}</ChipRow>
            <Field value={eTitle} onChangeText={setETitle} placeholder={eKind === "exam" ? "Exam title (e.g. Midterm)" : "Announcement title"} />
            <Field value={eBody} onChangeText={setEBody} placeholder="Details (optional)" />
            {eKind === "exam" && <Field value={eDate} onChangeText={setEDate} placeholder="Exam date YYYY-MM-DD" autoCapitalize="none" />}
            <Btn label="Post" disabled={busy || !eTitle.trim()} onPress={saveEvent} />
          </>
        )}
      </View>
    </Screen>
  );
}
