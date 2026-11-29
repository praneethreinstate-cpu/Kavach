import { useState } from "react";
import { router } from "expo-router";

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  ArrowUpRight,
  LockKeyhole,
  UserRound,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react-native";

import { StatusBar } from "expo-status-bar";
import { COLORS } from "../constants/colors";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [message, setMessage] = useState("");

  const passwordValid = password.length >= 12;

  const passwordsMatch =
    password === confirmPassword;

  const handleRegister = () => {
    setMessage("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setMessage("Please fill all fields.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailValid) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!passwordValid) {
      setMessage("Password must contain at least 12 characters.");
      return;
    }

    if (!passwordsMatch) {
      setMessage("Passwords do not match.");
      return;
    }

    setPassword("");
    setConfirmPassword("");
    router.replace("/recovery-key");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back to login */}

          <Pressable
            style={styles.backButton}
            onPress={() => router.replace("/login")}
            accessibilityRole="button"
          >
            <ArrowLeft
              size={18}
              color={COLORS.primary}
            />

            <Text style={styles.backText}>
              Back to login
            </Text>
          </Pressable>

          {/* Branding */}

          <Text style={styles.brandName}>
            kavach
            <Text style={styles.brandDot}>.</Text>
          </Text>

          {/* Lock Icon */}

          <View style={styles.lockContainer}>
            <View style={styles.lockCircle}>
              <LockKeyhole
                size={28}
                color={COLORS.gold}
                strokeWidth={1.5}
              />
            </View>
          </View>

          {/* Heading */}

          <Text style={styles.tagline}>
            YOUR SPACE. YOUR RULES.
          </Text>

          <Text style={styles.heading}>
            Create your account.
          </Text>

          <Text style={styles.subtitle}>
            Start protecting what matters to you.
          </Text>

          {/* Registration Form */}

          <View style={styles.form}>

            <Text style={styles.label}>
              Full name
            </Text>

            <View style={styles.inputContainer}>
              <UserRound
                size={18}
                color={COLORS.gold}
              />

              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor={COLORS.muted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                accessibilityLabel="Full name"
              />
            </View>

            {/* Email */}

            <Text style={styles.label}>
              Email address
            </Text>

            <View style={styles.inputContainer}>
              <Mail
                size={18}
                color={COLORS.gold}
              />

              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={COLORS.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Email address"
              />
            </View>

            {/* Master Password */}

            <Text style={styles.label}>
              Master password
            </Text>

            <View style={styles.inputContainer}>
              <LockKeyhole
                size={18}
                color={COLORS.gold}
              />

              <TextInput
                style={styles.input}
                placeholder="At least 12 characters"
                placeholderTextColor={COLORS.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Master password"
              />

              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onPress={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? (
                  <EyeOff
                    size={19}
                    color={COLORS.muted}
                  />
                ) : (
                  <Eye
                    size={19}
                    color={COLORS.muted}
                  />
                )}
              </Pressable>
            </View>

            {/* Password Length Hint */}

            <Text style={styles.hint}>
              {password.length === 0
                ? "Use at least 12 characters."
                : passwordValid
                ? "Minimum password length met."
                : `${12 - password.length} more characters required.`}
            </Text>

            {/* Confirm Password */}

            <Text style={styles.label}>
              Confirm password
            </Text>

            <View style={styles.inputContainer}>
              <LockKeyhole
                size={18}
                color={COLORS.gold}
              />

              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor={COLORS.muted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Confirm password"
              />
            </View>

            {/* Create Account */}

            <Pressable
              style={styles.submitButton}
              onPress={handleRegister}
              accessibilityRole="button"
            >
              <Text style={styles.submitText}>
                Create Account
              </Text>

              <ArrowUpRight
                size={21}
                color={COLORS.buttonText}
              />
            </Pressable>

            {message !== "" && (
              <Text
                style={styles.message}
                accessibilityLiveRegion="polite"
              >
                {message}
              </Text>
            )}

            {/* Divider */}

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>
                or continue with
              </Text>

              <View style={styles.divider} />
            </View>

            {/* Google Sign Up */}

            <Pressable
              style={styles.googleButton}
              accessibilityRole="button"
              onPress={() =>
                setMessage(
                  "Google sign-up is not connected yet."
                )
              }
            >
              <Text style={styles.googleText}>
                Continue with Google
              </Text>
            </Pressable>

            {/* Existing User */}

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <Pressable
                onPress={() => router.replace("/login")}
                accessibilityRole="button"
              >
                <Text style={styles.loginLink}>
                  Login
                </Text>
              </Pressable>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardView: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 16,
  },

  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
  },

  backText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
  },

  brandName: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 38,
    lineHeight: 48,
    includeFontPadding: false,
    color: COLORS.primary,
    marginTop: 4,
  },

  brandDot: {
    color: COLORS.gold,
  },

  lockContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 14,
  },

  lockCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: COLORS.gold,
    alignItems: "center",
    justifyContent: "center",
  },

  tagline: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    letterSpacing: 2,
    color: COLORS.gold,
    textAlign: "center",
  },

  heading: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 26,
    lineHeight: 34,
    includeFontPadding: false,
    color: COLORS.primary,
    textAlign: "center",
    marginTop: 8,
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },

  form: {
    width: "100%",
    maxWidth: 420,
  },

  label: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.primary,
    marginBottom: 6,
    marginTop: 10,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    gap: 10,
  },

  input: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.primary,
    paddingVertical: 10,
    includeFontPadding: false,
  },

  hint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
  },

  submitButton: {
    backgroundColor: COLORS.button,
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginTop: 18,
  },

  submitText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: COLORS.buttonText,
  },

  message: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
    textAlign: "center",
    marginTop: 10,
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 14,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
  },

  googleButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },

  googleText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: COLORS.primary,
  },

  loginContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    marginBottom: 8,
  },

  loginText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
  },

  loginLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.gold,
    textDecorationLine: "underline",
  },
});
