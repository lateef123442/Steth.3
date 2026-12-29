import React, { useEffect, useState } from "react";
import { Alert, Text, View, Linking } from "react-native";
import { colors, spacing, type } from "../../theme/tokens";
import PressableScale from "../../components/animated/PressableScale";
import { Btn, Card, Field, Label, Muted, s } from "../../components/study/ui";
import { CourseLiveClass, fetchCourseLiveClasses, saveCourseLiveClass, deleteCourseLiveClass } from "../../lib/courseApi";

const meetPattern = /^https:\/\/meet\.google\.com\/[a-z0-9-]+(?:\?[^\s]*)?$/i;
const localDate = (value: string) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function CourseLiveClassesPanel({ courseId }: { courseId: string }) {
  const [items, setItems] = useState<CourseLiveClass[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meetUrl, setMeetUrl] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("60");
  const [busy, setBusy] = useState(false);
  const load = async () => { try { setItems(await fetchCourseLiveClasses(courseId)); } catch (e: any) { Alert.alert("Couldn't load live classes", e?.message ?? "Try again."); } };
  useEffect(() => { void load(); }, [courseId]);
  const create = async () => {
    if (busy) return;
    if (title.trim().length < 2) return Alert.alert("Class title", "Enter a title for this class.");
    if (!meetPattern.test(meetUrl.trim())) return Alert.alert("Google Meet link", "Paste a valid link beginning https://meet.google.com/.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return Alert.alert("Date and time", "Use YYYY-MM-DD and 24-hour HH:MM format.");
    const mins = Number(duration);
    if (!Number.isInteger(mins) || mins < 15 || mins > 240) return Alert.alert("Duration", "Choose a duration from 15 to 240 minutes.");
    const start = new Date(`${date}T${time}:00`);
    if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) return Alert.alert("Start time", "The class must be scheduled for a future time.");
    setBusy(true);
    try { await saveCourseLiveClass({ courseId, title: title.trim(), description: description.trim(), meetUrl: meetUrl.trim(), startsAt: start.toISOString(), durationMinutes: mins }); setTitle(""); setDescription(""); setMeetUrl(""); setDate(""); setTime(""); setDuration("60"); await load(); Alert.alert("Class scheduled", "Students in this course can now see the class and open its Google Meet link."); }
    catch (e: any) { Alert.alert("Couldn't schedule class", e?.message ?? "Try again."); }
    finally { setBusy(false); }
  };
  const remove = (item: CourseLiveClass) => Alert.alert("Delete live class?", "Students will no longer see this scheduled class.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: async () => { try { await deleteCourseLiveClass(item.id); await load(); } catch (e: any) { Alert.alert("Couldn't delete class", e?.message ?? "Try again."); } } },
  ]);
  return <View>
    <Text style={s.h2}>Online classes</Text>
    <Muted style={{ marginTop: 4 }}>Schedule a class and paste its Google Meet link. Steth manages the class details; the video meeting opens in Google Meet.</Muted>
    <Label>SCHEDULED CLASSES</Label>
    {items.length === 0 && <Muted>No online classes scheduled yet.</Muted>}
    {items.map((item) => <Card key={item.id} style={{ marginTop: spacing.sm }}>
      <Text style={s.h3}>{item.title}</Text>
      <Muted>{localDate(item.starts_at)} · {item.duration_minutes} minutes</Muted>
      {!!item.description && <Text style={[type.body, { color: colors.text, marginTop: 6 }]}>{item.description}</Text>}
      <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.sm }}>
        <PressableScale onPress={() => Linking.openURL(item.meet_url).catch(() => Alert.alert("Couldn't open Meet", "Check that Google Meet is installed or open the link in your browser."))}><Text style={{ color: colors.teal, fontWeight: "700" }}>Open Meet link</Text></PressableScale>
        <PressableScale onPress={() => remove(item)}><Text style={{ color: colors.danger, fontWeight: "700" }}>Delete</Text></PressableScale>
      </View>
    </Card>)}
    <Label>NEW ONLINE CLASS</Label>
    <Field value={title} onChangeText={setTitle} placeholder="Class title (e.g. Upper Limb Revision)" />
    <Field value={description} onChangeText={setDescription} placeholder="Description or instructions (optional)" multiline />
    <Field value={meetUrl} onChangeText={setMeetUrl} placeholder="https://meet.google.com/xxx-xxxx-xxx" autoCapitalize="none" />
    <Field value={date} onChangeText={setDate} placeholder="Start date · YYYY-MM-DD" autoCapitalize="none" />
    <Field value={time} onChangeText={setTime} placeholder="Start time · 24-hour HH:MM" autoCapitalize="none" />
    <Field value={duration} onChangeText={setDuration} placeholder="Duration in minutes (15–240)" keyboardType="number-pad" />
    <Btn label={busy ? "Scheduling…" : "Schedule online class"} disabled={busy} onPress={create} />
  </View>;
}
