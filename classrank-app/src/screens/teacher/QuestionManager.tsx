import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Alert } from "react-native";
import { colors, spacing, type } from "../../theme/tokens";
import PressableScale from "../../components/animated/PressableScale";
import { Btn, Card, Chip, Empty, Field, Label, Muted, Tag, s } from "../../components/study/ui";
import { ChipRow } from "../../components/responsive";
import Dropdown from "../../components/Dropdown";
import { saveQuestion, saveQuestionsBulk, deleteCourseContent } from "../../lib/courseApi";
import { CourseBundle, CourseTopic, QuestionPurpose, questionIsTrueFalse, questionOptionLabel } from "../../lib/studyCourseSync";
import { generateQuestions, FileInfo } from "../../lib/studyAi";
import { parseQuestionBlocks, ParsedQuestion } from "../../lib/bulkImport";

const LETTERS = ["A", "B", "C", "D"] as const;
const MATH_SYMBOLS = ["²", "³", "⁴", "₁", "₂", "₃", "₄", "√", "π", "×", "÷", "±", "≤", "≥", "∑", "∫", "°", "→"];
export const PURPOSE_COPY: Record<QuestionPurpose, { title: string; blurb: string }> = {
  practice: { title: "Practice questions", blurb: "Add at least 10 per topic. Students must pass a 10-question check (7/10) to finish that topic; after that, they can practise these any time." },
  daily: { title: "Daily quiz questions", blurb: "Served a few at a time, at random, from topics a student has started reading. Only a student's first answer counts and earns points." },
  assessment: { title: "Test / exam question bank", blurb: "Never shown to students on their own. Pick from this bank when you schedule a practical, test or exam." },
};

/**
 * Add / list / bulk-import / AI-draft questions of ONE purpose for a course.
 * `fixedTopicId` pins everything to a topic (used inside a topic's own page); otherwise the teacher chooses a topic per question.
 */
export default function QuestionManager({ courseId, bundle, purpose, topics, fixedTopicId, onChanged, hideTitle }: {
  courseId: string; bundle: CourseBundle; purpose: QuestionPurpose; topics: CourseTopic[]; fixedTopicId?: string | null;
  onChanged: () => void | Promise<void>; hideTitle?: boolean;
}) {
  const pinned = fixedTopicId !== undefined;
  const [topicId, setTopicId] = useState<string | null>(pinned ? fixedTopicId! : null);
  const effTopic = pinned ? fixedTopicId! : topicId;
  const topicName = (id?: string | null) => topics.find((t) => t.id === id)?.title ?? "No topic";
  const [text, setText] = useState(""), [opts, setOpts] = useState(["", "", "", ""]), [right, setRight] = useState(0), [why, setWhy] = useState("");
  const [answerFormat, setAnswerFormat] = useState<"abcd" | "true_false">("abcd");
  const [busy, setBusy] = useState(false), [drafting, setDrafting] = useState(false);
  const [drafts, setDrafts] = useState<ParsedQuestion[]>([]);
  const [paste, setPaste] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const parsed = useMemo(() => (paste.trim() ? parseQuestionBlocks(paste) : null), [paste]);

  const list = bundle.questions.filter((q) => (q.purpose ?? "practice") === purpose && (!pinned || (q.topic_id ?? null) === (fixedTopicId ?? null)));
  const copy = PURPOSE_COPY[purpose];

  const run = async (fn: () => Promise<unknown>, fail: string) => {
    if (busy) return; setBusy(true);
    try { await fn(); await onChanged(); } catch (e: any) { Alert.alert(fail, e?.message ?? "Try again."); } finally { setBusy(false); }
  };
  const idFor = (name: string) => (name.trim() ? topics.find((t) => t.title.toLowerCase() === name.trim().toLowerCase())?.id ?? null : effTopic);

  const add = () => {
    if (!text.trim() || opts.slice(0, answerFormat === "true_false" ? 2 : 4).some((o) => !o.trim())) return Alert.alert("Incomplete", answerFormat === "true_false" ? "Enter the question and choose True or False as the correct answer." : "Enter the question and all four options.");
    run(async () => {
      await saveQuestion({ courseId, topicId: effTopic, purpose, question: text, options: answerFormat === "true_false" ? ["True", "False", "", ""] : opts.map((o) => o.trim()), correctIndex: right, explanation: why });
      setText(""); setOpts(["", "", "", ""]); setWhy(""); setRight(0); setAnswerFormat("abcd");
    }, "Couldn't save question");
  };
  const publish = async (items: ParsedQuestion[]) => {
    if (busy || !items.length) return 0;
    if (items.length > 500) {
      Alert.alert("Too many questions", "Import up to 500 questions at a time. Split the remaining questions into another batch.");
      return 0;
    }
    const unknownTopics = [...new Set(items.map((it) => it.topic.trim()).filter((name) => name && !topics.some((t) => t.title.toLowerCase() === name.toLowerCase())))];
    if (unknownTopics.length) {
      Alert.alert("Topic not found", `Create or select these course topics first, or remove their Topic lines:\n\n${unknownTopics.join(", ")}`);
      return 0;
    }
    setBusy(true);
    try {
      const count = await saveQuestionsBulk({
        courseId,
        purpose,
        questions: items.map((it) => ({ topicId: idFor(it.topic), question: it.question, options: it.options, correctIndex: it.correctIndex, explanation: it.explanation })),
      });
      await onChanged();
      Alert.alert("Import complete", `${count} question${count === 1 ? " was" : "s were"} saved successfully.`);
      return count;
    } catch (e: any) {
      Alert.alert("Questions not imported", e?.message ?? "The batch could not be saved. No questions from this batch were added. Check the question format and try again.");
      return 0;
    } finally {
      setBusy(false);
    }
  };
  const del = (id: string) => Alert.alert("Delete question?", "This can't be undone.", [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => run(() => deleteCourseContent("question", id), "Couldn't delete") }]);

  const draftWithAi = async () => {
    if (drafting) return; setDrafting(true);
    try {
      const inTopic = (m: { topic_id?: string | null }) => !effTopic || m.topic_id === effTopic;
      const notes = bundle.materials.filter((m) => m.kind !== "file").filter(inTopic).map((m) => `${m.title}: ${m.body}`).join("\n");
      const files = bundle.materials.filter((m) => m.kind === "file").filter(inTopic).slice(-3).map((m) => m.body);
      let info: FileInfo | null = null;
      const made = await generateQuestions({ subject: `${bundle.course.code} ${bundle.course.title}`, topic: effTopic ? topicName(effTopic) : undefined, notes, files, onFiles: (i) => { info = i; }, count: 5 });
      setDrafts(made.map((m) => ({ topic: effTopic ? topicName(effTopic) : "", question: m.q, options: m.options, correctIndex: m.correct, explanation: m.explanation })));
      const skipped = (info as FileInfo | null)?.skipped ?? 0;
      if (skipped > 0) Alert.alert("Some files weren't used", `${skipped} attached file${skipped === 1 ? "" : "s"} couldn't be read, so those questions use your notes and the other files.`);
    } catch { Alert.alert("Couldn't draft questions", "The AI service is unreachable. Check your connection."); } finally { setDrafting(false); }
  };

  const hasSource = bundle.materials.some((m) => (!effTopic || m.topic_id === effTopic));

  return (
    <View>
      {!hideTitle && <><Text style={s.h2}>{copy.title}</Text><Muted style={{ marginTop: 2 }}>{copy.blurb}</Muted></>}
      <Muted style={{ marginTop: spacing.sm }}>{list.length} question{list.length === 1 ? "" : "s"}{pinned ? " in this topic" : ""}</Muted>
      {list.length === 0 && <Empty icon="📝" title="No questions yet" body="Add one below, paste many at once, or let AI draft some from your resources." />}
      {list.map((q) => q.id === editingId ? (
        <QuestionEditCard key={q.id} q={q} topics={topics} pinned={pinned} busy={busy} onCancel={() => setEditingId(null)}
          onSave={(v) => run(async () => { await saveQuestion({ id: q.id, courseId, topicId: v.topicId, purpose: q.purpose ?? purpose, question: v.question, options: v.options, correctIndex: v.correctIndex, explanation: v.explanation }); setEditingId(null); }, "Couldn't save changes")} />
      ) : (
        <Card key={q.id} style={{ flexDirection: "row", alignItems: "center", marginTop: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyMedium} numberOfLines={2}>{q.question}</Text>
            <Muted>{q.topic || "No topic"} · answer {questionOptionLabel(q.options, q.correct_index)}</Muted>
          </View>
          <PressableScale onPress={() => setEditingId(q.id)} disabled={busy} style={{ padding: spacing.sm }} accessibilityRole="button" accessibilityLabel="Edit question"><Text style={[s.muted, { color: colors.teal, fontWeight: "700" }]}>Edit</Text></PressableScale>
          <PressableScale onPress={() => del(q.id)} style={{ padding: spacing.sm }}><Text style={s.muted}>Delete</Text></PressableScale>
        </Card>
      ))}

      <Label>ADD A QUESTION</Label>
      {!pinned && (
        <>
          <Muted style={{ fontWeight: "600" }}>Topic{purpose === "daily" ? " (students unlock it by reading this topic)" : ""}</Muted>
          <Dropdown
            value={topicId}
            options={[{ value: "", label: "No topic" }, ...topics.map((t) => ({ value: t.id, label: t.title }))]}
            onSelect={(value) => setTopicId(value || null)}
            placeholder="Choose a topic"
            title="Choose a topic"
            searchable
          />
        </>
      )}
      <MathTextField value={text} onChangeText={setText} placeholder="Question — add formulas and symbols as needed" multiline />
      <Muted style={{ marginTop: spacing.sm }}>ANSWER FORMAT</Muted>
      <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
        <Chip label="A · B · C · D" on={answerFormat === "abcd"} onPress={() => { setAnswerFormat("abcd"); setOpts(["", "", "", ""]); setRight(0); }} />
        <Chip label="True / False" on={answerFormat === "true_false"} onPress={() => { setAnswerFormat("true_false"); setOpts(["True", "False", "", ""]); setRight((v) => Math.min(v, 1)); }} />
      </View>
      {opts.slice(0, answerFormat === "true_false" ? 2 : 4).map((o, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <PressableScale onPress={() => setRight(i)} style={{ marginTop: spacing.sm, width: 76, minHeight: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: right === i ? colors.success : colors.border, paddingHorizontal: spacing.xs }}>
            <Text style={[type.label, { color: right === i ? "#fff" : colors.text }]}>{answerFormat === "true_false" ? (i === 0 ? "TRUE" : "FALSE") : LETTERS[i]}</Text>
          </PressableScale>
          {answerFormat === "true_false" ? <Text style={[type.body, { flex: 1, padding: spacing.sm }]}>{o}</Text> : <TextInput style={[s.input, { flex: 1 }]} value={o} onChangeText={(v) => setOpts(opts.map((x, k) => (k === i ? v : x)))} placeholder={`Option ${LETTERS[i]}`} placeholderTextColor={colors.textFaint} />}
        </View>
      ))}
      <Muted style={{ marginTop: 4 }}>{answerFormat === "true_false" ? "Tap True or False to mark the correct answer." : "Tap a letter to mark the correct answer (green)."}</Muted>
      <MathTextField value={why} onChangeText={setWhy} placeholder="Explanation shown after answering" />
      <Btn label={busy ? "Saving…" : "Add question"} disabled={busy} onPress={add} />

      <Label>DRAFT WITH AI</Label>
      <Muted>Drafts 5 questions from {effTopic ? `“${topicName(effTopic)}”` : "this course's resources"}. Check each one: AI can be wrong. Nothing reaches students until you publish it.</Muted>
      <Btn ghost label={drafting ? "Drafting…" : "Draft 5 questions"} onPress={draftWithAi} disabled={drafting || !hasSource} />
      {!hasSource && <Muted>Add a resource first so the questions are based on your content.</Muted>}
      {drafts.map((d, i) => (
        <Card key={i} style={{ marginTop: spacing.sm }}>
          <Text style={s.h3}>{d.question}</Text>
          {d.options.map((o, k) => <Text key={k} style={[type.body, { color: k === d.correctIndex ? colors.success : colors.text, marginTop: 2 }]}>{LETTERS[k]}. {o}{k === d.correctIndex ? "  ✓" : ""}</Text>)}
          {!!d.explanation && <Muted style={{ marginTop: 6 }}>{d.explanation}</Muted>}
          <View style={[s.row, { marginTop: spacing.sm }]}>
            <Chip label="Publish" on onPress={async () => { if (await publish([d])) setDrafts((x) => x.filter((_, k) => k !== i)); }} />
            <Chip label="Discard" on={false} onPress={() => setDrafts((x) => x.filter((_, k) => k !== i))} />
          </View>
        </Card>
      ))}
      {drafts.length > 1 && <Btn label={`Publish all ${drafts.length}`} disabled={busy} onPress={async () => { if (await publish(drafts)) setDrafts([]); }} />}

      <Label>PASTE MANY QUESTIONS</Label>
      <Muted>Paste questions in the format below. Blank lines are supported, and numbered questions or Q: headings can also start new questions without blank lines. Each question needs four options and an Answer line. Optional Why: and Topic: lines are supported. Import is saved as one safe batch: if a question is invalid, none of that batch is saved, and the error is shown.</Muted>
      <TextInput style={[s.input, { minHeight: 130, textAlignVertical: "top" }]} multiline value={paste} onChangeText={setPaste} autoCapitalize="none"
        placeholder={"Q: What is the SI unit of force?\nA) Joule\nB) Newton\nC) Watt\nD) Pascal\nAnswer: B\nWhy: F = ma, measured in newtons."} placeholderTextColor={colors.textFaint} />
      {parsed && (
        <>
          <Muted style={{ marginTop: 6 }}>{parsed.questions.length} valid question{parsed.questions.length === 1 ? "" : "s"} ready{parsed.errors.length ? ` · ${parsed.errors.length} need fixing` : ""}. Maximum 500 per import.</Muted>
          {parsed.errors.map((e) => <Text key={e.block} style={[type.caption, { color: colors.danger }]}>Question {e.block}: {e.message}</Text>)}
          <Btn label={`Import ${parsed.questions.length} question${parsed.questions.length === 1 ? "" : "s"}`} disabled={busy || parsed.questions.length === 0}
            onPress={async () => { const n = await publish(parsed.questions); if (n === parsed.questions.length && n > 0) setPaste(""); }} />
        </>
      )}
    </View>
  );
}

type QuestionRow = CourseBundle["questions"][number];

/** Edits one existing question in place (same fields as adding), so a teacher never has to delete and retype it. */
function QuestionEditCard({ q, topics, pinned, busy, onSave, onCancel }: {
  q: QuestionRow; topics: CourseTopic[]; pinned: boolean; busy: boolean;
  onSave: (v: { question: string; options: string[]; correctIndex: number; explanation: string; topicId: string | null }) => void; onCancel: () => void;
}) {
  const [text, setText] = useState(q.question);
  const [opts, setOpts] = useState<string[]>([0, 1, 2, 3].map((i) => q.options?.[i] ?? ""));
  const [right, setRight] = useState(q.correct_index);
  const [answerFormat, setAnswerFormat] = useState<"abcd" | "true_false">(questionIsTrueFalse(q.options) ? "true_false" : "abcd");
  const [why, setWhy] = useState(q.explanation ?? "");
  const [topicId, setTopicId] = useState<string | null>(q.topic_id ?? null);
  const changed = text !== q.question || opts.some((o, i) => o !== (q.options?.[i] ?? "")) || right !== q.correct_index || why !== (q.explanation ?? "") || topicId !== (q.topic_id ?? null);
  const save = () => {
    if (!text.trim() || opts.slice(0, answerFormat === "true_false" ? 2 : 4).some((o) => !o.trim())) return Alert.alert("Incomplete", "Enter the question and all required answer choices.");
    onSave({ question: text, options: answerFormat === "true_false" ? ["True", "False", "", ""] : opts.map((o) => o.trim()), correctIndex: right, explanation: why, topicId });
  };
  return (
    <Card style={{ marginTop: spacing.sm, borderColor: colors.teal }}>
      <Text style={s.h3}>Edit question</Text>
      {!pinned && topics.length > 0 && (
        <>
          <Muted style={{ fontWeight: "600", marginTop: spacing.sm }}>Topic</Muted>
          <Dropdown
            value={topicId}
            options={[{ value: "", label: "No topic" }, ...topics.map((t) => ({ value: t.id, label: t.title }))]}
            onSelect={(value) => setTopicId(value || null)}
            placeholder="Choose a topic"
            title="Choose a topic"
            searchable
          />
        </>
      )}
      <MathTextField value={text} onChangeText={setText} placeholder="Question — add formulas and symbols as needed" multiline />
      <Muted style={{ marginTop: spacing.sm }}>ANSWER FORMAT</Muted>
      <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
        <Chip label="A · B · C · D" on={answerFormat === "abcd"} onPress={() => { setAnswerFormat("abcd"); setOpts(["", "", "", ""]); setRight(0); }} />
        <Chip label="True / False" on={answerFormat === "true_false"} onPress={() => { setAnswerFormat("true_false"); setOpts(["True", "False", "", ""]); setRight((v) => Math.min(v, 1)); }} />
      </View>
      {opts.slice(0, answerFormat === "true_false" ? 2 : 4).map((o, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <PressableScale onPress={() => setRight(i)} style={{ marginTop: spacing.sm, width: 76, minHeight: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: right === i ? colors.success : colors.border, paddingHorizontal: spacing.xs }}>
            <Text style={[type.label, { color: right === i ? "#fff" : colors.text }]}>{answerFormat === "true_false" ? (i === 0 ? "TRUE" : "FALSE") : LETTERS[i]}</Text>
          </PressableScale>
          {answerFormat === "true_false" ? <Text style={[type.body, { flex: 1, padding: spacing.sm }]}>{o}</Text> : <TextInput style={[s.input, { flex: 1 }]} value={o} onChangeText={(v) => setOpts(opts.map((x, k) => (k === i ? v : x)))} placeholder={`Option ${LETTERS[i]}`} placeholderTextColor={colors.textFaint} />}
        </View>
      ))}
      <Muted style={{ marginTop: 4 }}>{answerFormat === "true_false" ? "Tap True or False to mark the correct answer." : "Tap a letter to mark the correct answer (green)."}</Muted>
      <MathTextField value={why} onChangeText={setWhy} placeholder="Explanation shown after answering" />
      <Muted>Tests and exams already scheduled keep the wording they were created with.</Muted>
      <View style={[s.row, { marginTop: spacing.sm }]}>
        <Chip label={busy ? "Saving…" : "Save changes"} on onPress={() => { if (busy) return; if (!changed) return onCancel(); save(); }} />
        <Chip label="Cancel" on={false} onPress={onCancel} />
      </View>
    </Card>
  );
}


/** Plain-text math entry with Unicode superscript/subscript and formula symbols; no fragile TeX dependency. */
function MathTextField({ value, onChangeText, placeholder, multiline = false }: { value: string; onChangeText: (value: string) => void; placeholder: string; multiline?: boolean }) {
  const [selection, setSelection] = React.useState({ start: value.length, end: value.length });
  const insert = (symbol: string) => {
    const start = Math.max(0, Math.min(selection.start, value.length));
    const end = Math.max(start, Math.min(selection.end, value.length));
    const next = value.slice(0, start) + symbol + value.slice(end);
    onChangeText(next);
    const cursor = start + symbol.length;
    setSelection({ start: cursor, end: cursor });
  };
  return (
    <View style={{ marginTop: spacing.sm }}>
      <TextInput value={value} onChangeText={onChangeText} onSelectionChange={(event: any) => setSelection(event.nativeEvent.selection)} selection={selection} style={[s.input, multiline && { minHeight: 88, textAlignVertical: "top" }]} placeholder={placeholder} placeholderTextColor={colors.textFaint} multiline={multiline} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
        {MATH_SYMBOLS.map((symbol) => <PressableScale key={symbol} onPress={() => insert(symbol)} style={{ minWidth: 34, height: 32, paddingHorizontal: 7, alignItems: "center", justifyContent: "center", borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}><Text style={type.bodyMedium}>{symbol}</Text></PressableScale>)}
      </View>
    </View>
  );
}
