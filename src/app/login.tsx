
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
  Alert,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react-native";

import { StatusBar } from "expo-status-bar";

import { COLORS } from "../constants/colors";
import VaultIllustration from "../components/VaultIllustration";

// Demo credentials — development testing only

const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "Kavach@123";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { width, height } = useWindowDimensions();

  const illustrationSize = Math.min(
    width * 0.42,
    height * 0.19,
    160
  );

  // Login functionality

  const handleLogin = () => {
    if (!username.trim() || !password) {
      Alert.alert(
        "Required fields",
        "Please enter your username and master password."
      );
      return;
    }

    if (
      username.trim() === DEMO_USERNAME &&
      password === DEMO_PASSWORD
    ) {
      setPassword("");
      setShowPassword(false);
      router.replace("/dashboard");
    } else {
      Alert.alert(
        "Login failed",
        "Invalid username or password."
      );
    }
  };

  // Google SSO

  const handleGoogleLogin = () => {
    Alert.alert(
      "Google Sign In",
      "SSO integration will be added later."
    );
  };

  // Registration

const handleRegister = () => {
  router.push("/register");
};

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Branding */}

          <View style={styles.brandContainer}>
            <Text style={styles.welcomeLabel}>
              WELCOME TO
            </Text>

            <Text style={styles.brandName}>
              kavach
              <Text style={styles.brandDot}>.</Text>
            </Text>
          </View>

          {/* Vault Illustration */}

          <View style={styles.illustrationContainer}>
            <VaultIllustration size={illustrationSize} />
          </View>

          {/* Heading */}

          <Text style={styles.tagline}>
            YOUR KEY. YOUR WORLD.
          </Text>

          <Text style={styles.heading}>
            Welcome
          </Text>

          <Text style={styles.subtitle}>
            Step into your own.
          </Text>

          {/* Login Form */}

          <View style={styles.form}>

            {/* Username */}

            <View style={styles.inputContainer}>
              <UserRound
                size={19}
                color={COLORS.gold}
                strokeWidth={1.5}
              />

              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor={COLORS.muted}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Username"
                returnKeyType="next"
                selectionColor={COLORS.gold}
              />

              <View style={styles.iconSpace} />
            </View>

            {/* Master Password */}

            <View style={styles.inputContainer}>
              <LockKeyhole
                size={19}
                color={COLORS.gold}
                strokeWidth={1.5}
              />

              <TextInput
                style={styles.input}
                placeholder="Master password"
                placeholderTextColor={COLORS.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Master password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                selectionColor={COLORS.gold}
              />

              <Pressable
                onPress={() =>
                  setShowPassword((previous) => !previous)
                }
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? "Hide password"
                    : "Show password"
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

            {/* Arrow Login Button */}

            <Pressable
              style={styles.loginButton}
              onPress={handleLogin}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
            >
              <ArrowRight
                size={29}
                color={COLORS.buttonText}
                strokeWidth={1.8}
              />
            </Pressable>

            <Text style={styles.signInLabel}>
              Sign in
            </Text>

            {/* Divider */}

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>
                or
              </Text>

              <View style={styles.divider} />
            </View>

            {/* Google SSO */}

            <Pressable
              style={styles.googleButton}
              onPress={handleGoogleLogin}
              accessibilityRole="button"
            >
              <Text style={styles.googleText}>
                Continue with Google
              </Text>
            </Pressable>

            {/* Registration */}

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>
                New to Kavach?
              </Text>

              <Pressable
                onPress={handleRegister}
                accessibilityRole="button"
              >
                <Text style={styles.registerLink}>
                  Create account
                </Text>
              </Pressable>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles must remain outside the Login function.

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
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingVertical: 10,
  },

  brandContainer: {
    alignItems: "center",
  },

  welcomeLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 10,
    letterSpacing: 4,
    color: COLORS.gold,
  },

  brandName: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 42,
    lineHeight: 54,
    includeFontPadding: false,
    color: COLORS.primary,
  },

  brandDot: {
    color: COLORS.gold,
  },

  illustrationContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 2,
  },

  tagline: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    letterSpacing: 2.5,
    color: COLORS.gold,
    textAlign: "center",
  },

  heading: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 26,
    lineHeight: 34,
    includeFontPadding: false,
    color: COLORS.primary,
    marginTop: 6,
    textAlign: "center",
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
    marginBottom: 12,
  },

  form: {
    width: "100%",
    maxWidth: 420,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 15,
    marginBottom: 10,
  },

  input: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: COLORS.primary,
    textAlign: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    includeFontPadding: false,
  },

  iconSpace: {
    width: 19,
  },

  loginButton: {
    width: 56,
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.button,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  signInLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
    textAlign: "center",
    marginTop: 4,
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
    gap: 12,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
  },

  googleButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
  },

  googleText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: COLORS.primary,
  },

  registerContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 12,
  },

  registerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
  },

  registerLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.gold,
    textDecorationLine: "underline",
  },
});
