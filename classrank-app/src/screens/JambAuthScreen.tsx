import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { colors, radii, spacing, type, shadow, motion } from "../theme/tokens";
import { LinearGradient } from "expo-linear-gradient";
import PressableScale from "../components/animated/PressableScale";
import PulseRing from "../components/animated/PulseRing";

type Mode = "signup" | "login";

export default function JambAuthScreen() {
  const navigation = useNavigation<NavigationProp<{ JambAuth: undefined; JambDashboard: undefined }>>();
  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const entrance = useRef(new Animated.Value(0)).current;
  const formMotion = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(entrance, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 125 }).start();
  }, [entrance]);
  useEffect(() => {
    formMotion.setValue(0);
    Animated.timing(formMotion, { toValue: 1, duration: motion.timingMedium.duration, useNativeDriver: true }).start();
  }, [mode, formMotion]);

  const isSignup = mode === "signup";
  const canContinue = email.trim().length > 0 && password.length >= 6 && (!isSignup || name.trim().length > 0);

  const showPreviewNotice = () => {
    Alert.alert("Coming soon", "Password recovery will be connected when JAMB accounts are implemented.");
  };
  const openDashboardPreview = () => navigation.navigate("JambDashboard");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Animated.ScrollView style={{ opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <PressableScale onPress={() => navigation.goBack()} style={styles.backButton} accessibilityRole="button">
            <Ionicons name="arrow-back" size={18} color={colors.text} />
            <Text style={styles.backText}>Back to Steth</Text>
          </PressableScale>

          <View style={styles.brandRow}>
            <LinearGradient colors={["#0D9488", "#176B68"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.brandMark}>
              <Ionicons name="school" size={22} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.brandWords}>
              <Text style={styles.brandName}>STETH</Text>
              <Text style={styles.brandSub}>JAMB PREP</Text>
            </View>
            <View style={styles.portalPill}><Text style={styles.portalPillText}>UTME PORTAL</Text></View>
          </View>

          <LinearGradient colors={["#10162C", "#17384D", "#0D615B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
            <View pointerEvents="none" style={styles.heroPulse}>
              <PulseRing size={122} strokeWidth={3} progress={1} color="rgba(139,232,211,0.52)" trackColor="rgba(255,255,255,0.10)" pulse>
                <View style={styles.heroPulseCenter}><Ionicons name="sparkles" size={25} color="#C7F5E9" /></View>
              </PulseRing>
            </View>
            <View style={styles.heroIconWrap}>
              <Ionicons name="book-outline" size={27} color="#FFFFFF" />
            </View>
            <Text style={styles.heroEyebrow}>YOUR JAMB JOURNEY STARTS HERE</Text>
            <Text style={styles.heroTitle}>Prepare with purpose. Aim higher.</Text>
            <Text style={styles.heroDescription}>
              Your practice, study resources and preparation tools — brought together in one focused space.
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
          </LinearGradient>

          <View style={styles.formCard}>
            <Text style={styles.formEyebrow}>JAMB STUDENT ACCESS</Text>
            <Text style={styles.formTitle}>{isSignup ? "Create your account" : "Welcome back"}</Text>
            <Text style={styles.formDescription}>
              {isSignup ? "Set up your account and get ready to start practising." : "Sign in to continue your JAMB preparation."}
            </Text>
            <Text style={styles.previewNote}>Preview mode · Account access will be connected in a later phase.</Text>

            <View style={styles.modeSwitch}>
              <PressableScale
                onPress={() => setMode("signup")}
                style={[styles.modeButton, isSignup && styles.modeButtonActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSignup }}
              >
                <Text style={[styles.modeText, isSignup && styles.modeTextActive]}>Create account</Text>
              </PressableScale>
              <PressableScale
                onPress={() => setMode("login")}
                style={[styles.modeButton, !isSignup && styles.modeButtonActive]}
                accessibilityRole="tab"
                accessibilityState={{ selected: !isSignup }}
              >
                <Text style={[styles.modeText, !isSignup && styles.modeTextActive]}>Sign in</Text>
              </PressableScale>
            </View>

            <Animated.View style={{ opacity: formMotion, transform: [{ translateY: formMotion.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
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
              <PressableScale onPress={() => setShowPassword((value) => !value)} hitSlop={10} accessibilityRole="button" accessibilityLabel={showPassword ? "Hide password" : "Show password"}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={19} color={colors.textMuted} />
              </PressableScale>
            </View>
            {isSignup && <Text style={styles.passwordHint}>Use at least 6 characters for your password.</Text>}

            {!isSignup && (
              <PressableScale onPress={showPreviewNotice} style={styles.forgotButton}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </PressableScale>
            )}

            <PressableScale
              onPress={openDashboardPreview}
              disabled={!canContinue}
              style={[styles.primaryButton, !canContinue && styles.primaryButtonDisabled]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canContinue }}
            >
              <LinearGradient colors={["#0D9488", "#087C76"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFillObject} />
              <Text style={styles.primaryButtonText}>Explore JAMB Prep</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </PressableScale>
            </Animated.View>

            <Text style={styles.switchPrompt}>
              {isSignup ? "Already have an account?" : "New to JAMB Prep?"}{" "}
              <Text style={styles.switchLink} onPress={() => setMode(isSignup ? "login" : "signup")}>
                {isSignup ? "Sign in" : "Create account"}
              </Text>
            </Text>
          </View>

          <View style={styles.footerNote}>
            <Ionicons name="shield-checkmark-outline" size={15} color={colors.textMuted} />
            <Text style={styles.footerNoteText}>Built to help you prepare with confidence.</Text>
          </View>
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: "#F4F7FA" },
  content: { paddingHorizontal: 21, paddingTop: 10, paddingBottom: 34, flexGrow: 1 },
  backButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingVertical: 9, paddingHorizontal: 13, paddingRight: 16, gap: 8, borderRadius: radii.pill, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E8EDF2" },
  backText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily },
  brandRow: { flexDirection: "row", alignItems: "center", marginTop: 17, marginBottom: 18 },
  brandMark: { width: 44, height: 44, borderRadius: 15, alignItems: "center", justifyContent: "center", ...shadow.floating },
  brandWords: { marginLeft: 11 },
  brandName: { color: colors.ink, fontSize: 17, letterSpacing: 1.6, fontFamily: type.h1.fontFamily },
  brandSub: { color: colors.tealDeep, fontSize: 9, letterSpacing: 1.7, fontFamily: type.bodyBold.fontFamily, marginTop: 1 },
  portalPill: { marginLeft: "auto", borderRadius: radii.pill, backgroundColor: "#E6F4EF", borderWidth: 1, borderColor: "#D9ECE4", paddingHorizontal: 12, paddingVertical: 8 },
  portalPillText: { color: colors.tealDeep, fontSize: 8, letterSpacing: 1.1, fontFamily: type.bodyBold.fontFamily },
  heroCard: { borderRadius: 25, padding: 22, minHeight: 264, overflow: "hidden", position: "relative", justifyContent: "center", ...shadow.floating },
  heroIconWrap: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.13)", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 17 },
  heroEyebrow: { color: "#A9ECDD", fontSize: 8, letterSpacing: 1.6, fontFamily: type.bodyBold.fontFamily },
  heroTitle: { color: "#FFFFFF", fontSize: 27, lineHeight: 33, letterSpacing: -0.7, fontFamily: type.h1.fontFamily, marginTop: 9, maxWidth: 222 },
  heroDescription: { color: "#D6E5E8", fontSize: 11, lineHeight: 18, fontFamily: type.body.fontFamily, marginTop: 8, maxWidth: 228 },
  featureRow: { flexDirection: "row", flexWrap: "wrap", gap: 15, marginTop: 19 },
  featureItem: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(255,255,255,0.09)", borderWidth: 1, borderColor: "rgba(255,255,255,0.10)", borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 7 },
  featureText: { color: "#FFFFFF", fontSize: 9, fontFamily: type.bodySemibold.fontFamily },
  heroOrbOne: { position: "absolute", width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderColor: "rgba(255,255,255,0.09)", right: -74, top: -65 },
  heroOrbTwo: { position: "absolute", width: 112, height: 112, borderRadius: 56, borderWidth: 1, borderColor: "rgba(255,255,255,0.10)", right: -49, top: -40 },
  formCard: { backgroundColor: colors.card, borderRadius: 25, padding: 21, marginTop: 17, borderWidth: 1, borderColor: "#E7ECF2", ...shadow.card },
  formEyebrow: { color: colors.tealDeep, fontSize: 8, letterSpacing: 1.5, fontFamily: type.bodyBold.fontFamily },
  formTitle: { color: colors.ink, fontSize: 24, lineHeight: 30, letterSpacing: -0.5, fontFamily: type.h2.fontFamily, marginTop: 5 },
  formDescription: { color: colors.textMuted, fontSize: 11, lineHeight: 17, fontFamily: type.body.fontFamily, marginTop: 5 },
  previewNote: { color: colors.tealDeep, fontSize: 9, lineHeight: 14, marginTop: 8, fontFamily: type.bodySemibold.fontFamily },
  modeSwitch: { flexDirection: "row", backgroundColor: "#F0F3F7", borderRadius: 15, padding: 4, marginTop: 17, marginBottom: 1 },
  modeButton: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: 12 },
  modeButtonActive: { backgroundColor: colors.ink, ...shadow.card },
  modeText: { color: colors.textMuted, fontSize: 11, fontFamily: type.bodySemibold.fontFamily },
  modeTextActive: { color: "#FFFFFF", fontFamily: type.bodyBold.fontFamily },
  label: { color: colors.ink, fontSize: 10, fontFamily: type.bodySemibold.fontFamily, marginTop: 16, marginBottom: 7 },
  inputWrap: { minHeight: 51, flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1, borderColor: "#E5EAF0", backgroundColor: "#F8FAFC", paddingHorizontal: 13 },
  input: { flex: 1, minWidth: 0, color: colors.ink, fontSize: 13, fontFamily: type.body.fontFamily, paddingVertical: 12 },
  forgotButton: { alignSelf: "flex-end", marginTop: 8, paddingVertical: 5 },
  forgotText: { color: colors.tealDeep, fontSize: 10, fontFamily: type.bodyBold.fontFamily },
  primaryButton: { minHeight: 53, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 9, borderRadius: 15, marginTop: 20, overflow: "hidden", ...shadow.floating },
  primaryButtonDisabled: { opacity: 0.48, shadowOpacity: 0 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontFamily: type.bodyBold.fontFamily, letterSpacing: 0.15 },
  switchPrompt: { color: colors.textMuted, fontSize: 11, textAlign: "center", marginTop: 17, fontFamily: type.body.fontFamily },
  switchLink: { color: colors.tealDeep, fontFamily: type.bodyBold.fontFamily },
  footerNote: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 17 },
  footerNoteText: { color: colors.textFaint, fontSize: 9, fontFamily: type.body.fontFamily },

  heroPulse: { position: "absolute", right: -10, top: 42, opacity: 0.95 },
  heroPulseCenter: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.09)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)" },
  passwordHint: { color: colors.textFaint, fontSize: 9, marginTop: 6, fontFamily: type.body.fontFamily },
});
