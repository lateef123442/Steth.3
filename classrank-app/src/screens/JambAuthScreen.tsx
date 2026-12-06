import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { colors, radii, spacing, type, shadow } from "../theme/tokens";

type Mode = "signup" | "login";

export default function JambAuthScreen() {
  const navigation = useNavigation<NavigationProp<{ JambAuth: undefined; JambDashboard: undefined }>>();
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isSignup = mode === "signup";
  const canContinue = email.trim().length > 0 && password.length >= 6 && (!isSignup || name.trim().length > 0);

  const showPreviewNotice = () => {
    Alert.alert("Coming soon", "Password recovery will be connected when JAMB accounts are implemented.");
  };
  const openDashboardPreview = () => navigation.navigate("JambDashboard");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton} accessibilityRole="button">
            <Ionicons name="arrow-back" size={18} color={colors.text} />
            <Text style={styles.backText}>Back to Steth</Text>
          </Pressable>

          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="school" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.brandWords}>
              <Text style={styles.brandName}>STETH</Text>
              <Text style={styles.brandSub}>JAMB PREP</Text>
            </View>
            <View style={styles.portalPill}><Text style={styles.portalPillText}>UTME PORTAL</Text></View>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.heroIconWrap}>
              <Ionicons name="book-outline" size={27} color="#FFFFFF" />
            </View>
            <Text style={styles.heroEyebrow}>YOUR NEXT CHAPTER STARTS HERE</Text>
            <Text style={styles.heroTitle}>Prepare smarter for JAMB.</Text>
            <Text style={styles.heroDescription}>
              Build confidence one practice session at a time. Your JAMB study space starts here.
            </Text>
            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={15} color="#8CE4D4" />
                <Text style={styles.featureText}>CBT practice</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={15} color="#8CE4D4" />
                <Text style={styles.featureText}>Track progress</Text>
              </View>
            </View>
            <View style={styles.heroOrbOne} />
            <View style={styles.heroOrbTwo} />
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formEyebrow}>JAMB STUDENT ACCESS</Text>
            <Text style={styles.formTitle}>{isSignup ? "Create your account" : "Welcome back"}</Text>
            <Text style={styles.formDescription}>
              {isSignup ? "Set up your account and get ready to start practising." : "Sign in to continue your JAMB preparation."}
            </Text>
            <Text style={styles.previewNote}>Design preview only — account access will be connected in a later phase.</Text>

            <View style={styles.modeSwitch}>
              <Pressable
                onPress={() => setMode("signup")}
                style={[styles.modeButton, isSignup && styles.modeButtonActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSignup }}
              >
                <Text style={[styles.modeText, isSignup && styles.modeTextActive]}>Create account</Text>
              </Pressable>
              <Pressable
                onPress={() => setMode("login")}
                style={[styles.modeButton, !isSignup && styles.modeButtonActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: !isSignup }}
              >
                <Text style={[styles.modeText, !isSignup && styles.modeTextActive]}>Sign in</Text>
              </Pressable>
            </View>

            {isSignup && (
              <>
                <Text style={styles.label}>Full name</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color={colors.textFaint} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor={colors.textFaint}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                  />
                </View>
              </>
            )}

            <Text style={styles.label}>Email address</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={colors.textFaint} />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.textFaint}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textFaint} />
              <TextInput
                style={styles.input}
                placeholder={isSignup ? "Create a password" : "Enter your password"}
                placeholderTextColor={colors.textFaint}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={isSignup ? "new-password" : "current-password"}
                textContentType={isSignup ? "newPassword" : "password"}
                returnKeyType="done"
              />
              <Pressable onPress={() => setShowPassword((value) => !value)} hitSlop={10} accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={19} color={colors.textMuted} />
              </Pressable>
            </View>

            {!isSignup && (
              <Pressable onPress={showPreviewNotice} style={styles.forgotButton}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            )}

            <Pressable
              onPress={openDashboardPreview}
              disabled={!canContinue}
              style={[styles.primaryButton, !canContinue && styles.primaryButtonDisabled]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canContinue }}
            >
              <Text style={styles.primaryButtonText}>Enter dashboard preview</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>

            <Text style={styles.switchPrompt}>
              {isSignup ? "Already have an account?" : "New to JAMB Prep?"}{" "}
              <Text style={styles.switchLink} onPress={() => setMode(isSignup ? "login" : "signup")}>
                {isSignup ? "Sign in" : "Create account"}
              </Text>
            </Text>
          </View>

          <View style={styles.footerNote}>
            <Ionicons name="shield-checkmark-outline" size={15} color={colors.textMuted} />
            <Text style={styles.footerNoteText}>A dedicated study space for your JAMB journey.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xxxl, flexGrow: 1 },
  backButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingVertical: spacing.sm, paddingRight: spacing.md, gap: spacing.sm },
  backText: { color: colors.textMuted, fontSize: 13, fontFamily: type.bodySemibold.fontFamily },
  brandRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.lg, marginBottom: spacing.lg },
  brandMark: { width: 42, height: 42, borderRadius: radii.md, backgroundColor: colors.teal, alignItems: "center", justifyContent: "center" },
  brandWords: { marginLeft: spacing.sm },
  brandName: { color: colors.ink, fontSize: 16, letterSpacing: 1.5, fontFamily: type.h1.fontFamily },
  brandSub: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1.8, fontFamily: type.bodyBold.fontFamily, marginTop: 1 },
  portalPill: { marginLeft: "auto", borderRadius: radii.pill, backgroundColor: colors.tealTint, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  portalPillText: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1, fontFamily: type.bodyBold.fontFamily },
  heroCard: { backgroundColor: colors.ink, borderRadius: radii.xl, padding: spacing.xl, overflow: "hidden", position: "relative" },
  heroIconWrap: { width: 48, height: 48, borderRadius: radii.md, backgroundColor: "rgba(255,255,255,0.14)", alignItems: "center", justifyContent: "center", marginBottom: spacing.lg },
  heroEyebrow: { color: "#8CE4D4", fontSize: 9, letterSpacing: 1.5, fontFamily: type.bodyBold.fontFamily },
  heroTitle: { color: "#FFFFFF", fontSize: 28, lineHeight: 34, fontFamily: type.h1.fontFamily, marginTop: spacing.sm, maxWidth: 290 },
  heroDescription: { color: "#D2DEE8", fontSize: 13, lineHeight: 20, fontFamily: type.body.fontFamily, marginTop: spacing.sm, maxWidth: 310 },
  featureRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg, marginTop: spacing.lg },
  featureItem: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  featureText: { color: "#FFFFFF", fontSize: 11, fontFamily: type.bodySemibold.fontFamily },
  heroOrbOne: { position: "absolute", width: 150, height: 150, borderRadius: 75, borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", right: -60, top: -65 },
  heroOrbTwo: { position: "absolute", width: 105, height: 105, borderRadius: 53, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", right: -36, top: -42 },
  formCard: { backgroundColor: colors.card, borderRadius: radii.xl, padding: spacing.xl, marginTop: spacing.xl, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  formEyebrow: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1.4, fontFamily: type.bodyBold.fontFamily },
  formTitle: { color: colors.text, fontSize: 23, lineHeight: 29, fontFamily: type.h2.fontFamily, marginTop: spacing.xs },
  formDescription: { color: colors.textMuted, fontSize: 12, lineHeight: 18, fontFamily: type.body.fontFamily, marginTop: spacing.xs },
  previewNote: { color: colors.tealDeep, fontSize: 10, lineHeight: 15, marginTop: spacing.sm, fontFamily: type.bodySemibold.fontFamily },
  modeSwitch: { flexDirection: "row", backgroundColor: colors.paper, borderRadius: radii.md, padding: 4, marginTop: spacing.lg },
  modeButton: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: spacing.md, borderRadius: radii.sm },
  modeButtonActive: { backgroundColor: colors.ink },
  modeText: { color: colors.textMuted, fontSize: 12, fontFamily: type.bodySemibold.fontFamily },
  modeTextActive: { color: "#FFFFFF" },
  label: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily, marginTop: spacing.lg, marginBottom: spacing.sm },
  inputWrap: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing.sm, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, paddingHorizontal: spacing.md },
  input: { flex: 1, minWidth: 0, color: colors.text, fontSize: 14, fontFamily: type.body.fontFamily, paddingVertical: spacing.md },
  forgotButton: { alignSelf: "flex-end", marginTop: spacing.sm, paddingVertical: spacing.xs },
  forgotText: { color: colors.tealDeep, fontSize: 12, fontFamily: type.bodySemibold.fontFamily },
  primaryButton: { minHeight: 54, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: spacing.sm, backgroundColor: colors.tealDeep, borderRadius: radii.md, marginTop: spacing.xl, ...shadow.floating },
  primaryButtonDisabled: { opacity: 0.45, shadowOpacity: 0 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontFamily: type.bodyBold.fontFamily },
  switchPrompt: { color: colors.textMuted, fontSize: 12, textAlign: "center", marginTop: spacing.lg, fontFamily: type.body.fontFamily },
  switchLink: { color: colors.tealDeep, fontFamily: type.bodyBold.fontFamily },
  footerNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, marginTop: spacing.lg },
  footerNoteText: { color: colors.textMuted, fontSize: 10, fontFamily: type.body.fontFamily },
});
