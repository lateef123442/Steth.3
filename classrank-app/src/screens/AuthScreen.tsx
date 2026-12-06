import React, { useEffect, useState } from "react";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { View, Text, TextInput, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii, spacing, type, shadow } from "../theme/tokens";
import { useApp } from "../context/AppContext";
import { isValidEmail } from "../utils/validation";
import PressableScale from "../components/animated/PressableScale";
import Dropdown from "../components/Dropdown";
import { NIGERIAN_UNIVERSITIES } from "../data/nigerianUniversities";
import { peekPendingReferral, clearPendingReferral } from "../lib/referralApi";

type Mode = "signup" | "teacher" | "login" | "forgot";
const UNIVERSITY_OPTIONS = NIGERIAN_UNIVERSITIES.map((u) => ({ value: u, label: u }));

export default function AuthScreen() {
  const navigation = useNavigation<NavigationProp<{ JambAuth: undefined }>>();
  const { departments, years, signUp, signUpTeacher, signIn, resetPassword, authError, authLoading, clearAuthError } =
    useApp();
  const [mode, setMode] = useState<Mode>("signup");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  useEffect(() => { peekPendingReferral().then((c) => { if (c) setReferralCode((cur) => cur || c); }); }, []);
  const [inviteCode, setInviteCode] = useState("");

  const emailLooksValid = isValidEmail(email);

  const canSubmit =
    mode === "forgot"
      ? emailLooksValid
      : mode === "login"
      ? emailLooksValid && password.length > 0
      : mode === "signup"
      ? emailLooksValid && password.length >= 8 && name.trim().length > 0 && university !== "" && departmentId !== null && year !== null
      : emailLooksValid &&
        password.length >= 8 &&
        name.trim().length > 0 &&
        university !== "" &&
        departmentId !== null &&
        inviteCode.trim().length > 0;

  const switchMode = (next: Mode) => {
    clearAuthError();
    setResetSent(false);
    setMode(next);
  };

  const handleSubmit = async () => {
    if (!canSubmit || authLoading) return;
    if (mode === "forgot") {
      const sent = await resetPassword(email);
      if (sent) { setResetSent(true); clearAuthError(); }
      return;
    }
    if (mode === "login") {
      await signIn(email, password);
    } else if (mode === "signup" && departmentId && year) {
      await signUp({ email, password, name, university, departmentId, year, referralCode: referralCode.trim() || undefined });
      clearPendingReferral();
    } else if (mode === "teacher" && departmentId) {
      await signUpTeacher({ email, password, name, university, departmentId, inviteCode });
    }
  };

  const handleForgotPassword = () => {
    clearAuthError();
    setResetSent(false);
    setMode("forgot");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Steth</Text>
        <Text style={styles.subtitle}>{mode === "forgot" ? "Enter your account email and we’ll send you a secure password reset link." : "Every department. One leaderboard."}</Text>
        <PressableScale
          style={styles.jambEntry}
          onPress={() => navigation.navigate("JambAuth")}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel="Open JAMB Prep sign in and account creation"
        >
          <View style={styles.jambEntryMark}><Text style={styles.jambEntryMarkText}>J</Text></View>
          <View style={styles.jambEntryCopy}>
            <Text style={styles.jambEntryEyebrow}>FOR JAMB CANDIDATES</Text>
            <Text style={styles.jambEntryTitle}>Preparing for JAMB?</Text>
            <Text style={styles.jambEntrySubtitle}>Open JAMB Prep to create an account or sign in</Text>
          </View>
          <Text style={styles.jambEntryArrow}>›</Text>
        </PressableScale>

        {mode !== "forgot" && <View style={styles.modeRow}>
          {(["signup", "teacher", "login"] as Mode[]).map((m) => (
            <PressableScale
              key={m}
              style={[styles.modeButton, mode === m && styles.modeButtonActive]}
              onPress={() => switchMode(m)}
              haptic="selection"
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
            >
              <Text style={[styles.modeText, mode === m && styles.modeTextActive]}>
                {m === "signup" ? "Student" : m === "teacher" ? "Teacher" : "Log In"}
              </Text>
            </PressableScale>
          ))}
        </View>}

        {mode === "teacher" && (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>
              Teacher accounts require an invite code from your department admin. Ask them for one before signing up
              here.
            </Text>
          </View>
        )}

        {(mode === "signup" || mode === "teacher") && (
          <>
            <Text style={styles.label}>Your name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Jordan Smith"
              placeholderTextColor={colors.textFaint}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <Text style={styles.label}>University</Text>
            <Dropdown
              value={university || null}
              options={UNIVERSITY_OPTIONS}
              onSelect={setUniversity}
              placeholder="Select your university"
              title="Select your university"
              searchable
            />
          </>
        )}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@university.edu"
          placeholderTextColor={colors.textFaint}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        {email.length > 0 && !emailLooksValid && <Text style={styles.hintText}>That doesn't look like a valid email.</Text>}

        {mode !== "forgot" && (<>
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginTop: 0 }]}
            placeholder={mode === "login" ? "Your password" : "At least 8 characters, with a number"}
            placeholderTextColor={colors.textFaint}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            textContentType={mode === "login" ? "password" : "newPassword"}
            returnKeyType="done"
          />
          <PressableScale onPress={() => setShowPassword((v) => !v)} style={styles.showPassword} haptic="none" accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
            <Text style={styles.showPasswordText}>{showPassword ? "Hide" : "Show"}</Text>
          </PressableScale>
        </View>

        {mode === "login" && (
          <PressableScale onPress={handleForgotPassword} style={styles.forgotLink} haptic="none">
            <Text style={styles.forgotLinkText}>Forgot password?</Text>
          </PressableScale>
        )}

        </>)}

        {(mode === "signup" || mode === "teacher") && (
          <>
            <Text style={styles.label}>Department</Text>
            <Dropdown
              value={departmentId}
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              onSelect={setDepartmentId}
              placeholder="Select your department"
              title="Select your department"
              searchable
              emptyText="No departments loaded yet"
            />
            {departments.length === 0 && (
              <Text style={styles.hintText}>Loading departments. If this doesn't fill in, check your connection.</Text>
            )}
          </>
        )}

        {mode === "signup" && (
          <>
            <Text style={styles.label}>Year of study</Text>
            <Dropdown
              value={year === null ? null : String(year)}
              options={years.map((y) => ({ value: String(y), label: `Year ${y}` }))}
              onSelect={(v) => setYear(Number(v))}
              placeholder="Select your year"
              title="Year of study"
            />

            <Text style={styles.label}>Invite code (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Got one from a friend? Enter it here"
              placeholderTextColor={colors.textFaint}
              value={referralCode}
              onChangeText={setReferralCode}
              autoCapitalize="characters"
            />
          </>
        )}

        {mode === "teacher" && (
          <>
            <Text style={styles.label}>Invite code</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. A1B2C3D4"
              placeholderTextColor={colors.textFaint}
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
            />
          </>
        )}

        {mode === "forgot" && resetSent && <Text style={styles.successText}>If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.</Text>}
        {authError && <Text style={styles.errorText}>{authError}</Text>}

        <PressableScale
          style={[styles.button, (!canSubmit || authLoading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit || authLoading}
          haptic="medium"
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSubmit || authLoading }}
        >
          {authLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {mode === "forgot" ? (resetSent ? "Send another reset link" : "Send reset link") : mode === "login" ? "Log In" : mode === "teacher" ? "Create Teacher Account" : "Create Account"}
            </Text>
          )}
        </PressableScale>
        {mode === "forgot" && (
          <PressableScale onPress={() => switchMode("login")} style={styles.forgotLink} haptic="none">
            <Text style={styles.forgotLinkText}>Back to Log In</Text>
          </PressableScale>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  container: { padding: spacing.xxl, paddingBottom: spacing.xxxl * 2 },
  title: { ...type.hero, fontSize: 32, lineHeight: 36, color: colors.text, marginTop: spacing.md },
  subtitle: { ...type.body, color: colors.tealDeep, marginTop: spacing.xs, marginBottom: spacing.xl, fontStyle: "italic" },
  jambEntry: { flexDirection: "row", alignItems: "center", backgroundColor: colors.tealTint, borderRadius: radii.md, borderWidth: 1, borderColor: colors.teal, padding: spacing.md, marginBottom: spacing.lg },
  jambEntryMark: { width: 42, height: 42, borderRadius: radii.sm, backgroundColor: colors.teal, alignItems: "center", justifyContent: "center", marginRight: spacing.md },
  jambEntryMarkText: { color: "#fff", fontSize: 21, fontFamily: type.h3.fontFamily },
  jambEntryCopy: { flex: 1 },
  jambEntryEyebrow: { color: colors.tealDeep, fontSize: 10, letterSpacing: 1, fontFamily: type.bodyBold.fontFamily },
  jambEntryTitle: { color: colors.text, fontSize: 15, fontFamily: type.bodyBold.fontFamily, marginTop: 2 },
  jambEntrySubtitle: { color: colors.textMuted, fontSize: 11, lineHeight: 15, marginTop: 2, fontFamily: type.body.fontFamily },
  jambEntryArrow: { color: colors.tealDeep, fontSize: 28, marginLeft: spacing.xs, fontFamily: type.body.fontFamily },
  modeRow: { flexDirection: "row", backgroundColor: colors.card, borderRadius: radii.md, padding: 4, marginBottom: spacing.md, ...shadow.card },
  modeButton: { flex: 1, paddingVertical: spacing.sm, borderRadius: radii.sm, alignItems: "center" },
  modeButtonActive: { backgroundColor: colors.navy },
  modeText: { fontSize: 13, fontFamily: type.bodyBold.fontFamily, color: colors.textMuted },
  modeTextActive: { color: "#fff" },
  noticeBox: { backgroundColor: colors.violetTint, borderRadius: radii.sm, padding: spacing.md, marginBottom: 4 },
  noticeText: { ...type.caption, color: colors.text, lineHeight: 17 },
  label: { ...type.label, color: colors.textMuted, marginTop: spacing.lg, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.card,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
    fontFamily: type.body.fontFamily,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
  },
  hintText: { ...type.caption, color: colors.textMuted, marginTop: spacing.xs },
  passwordRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  showPassword: { paddingHorizontal: spacing.md, paddingVertical: spacing.md, minHeight: 48, justifyContent: "center", borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  showPasswordText: { fontSize: 14, color: colors.text, fontFamily: type.bodySemibold.fontFamily },
  forgotLink: { alignSelf: "flex-end", marginTop: spacing.sm },
  forgotLinkText: { fontSize: 13, color: colors.teal, fontFamily: type.bodySemibold.fontFamily },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { color: colors.text, fontSize: 13, fontFamily: type.bodySemibold.fontFamily },
  chipTextSelected: { color: "#fff" },
  successText: { ...type.caption, color: colors.tealDeep, marginTop: spacing.lg, textAlign: "center" },
  errorText: { color: colors.danger, ...type.caption, marginTop: spacing.lg, textAlign: "center" },
  button: {
    marginTop: spacing.xxl,
    backgroundColor: colors.navy,
    borderRadius: radii.md,
    paddingVertical: spacing.lg,
    alignItems: "center",
    ...shadow.floating,
  },
  buttonDisabled: { opacity: 0.4, shadowOpacity: 0 },
  buttonText: { color: "#fff", fontSize: 16, fontFamily: type.h3.fontFamily },
});
