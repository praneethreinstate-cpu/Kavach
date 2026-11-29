
import { useState } from "react";
import { router } from "expo-router";

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Copy,
  Download,
  Check,
  ArrowUpRight,
} from "lucide-react-native";

import * as Crypto from "expo-crypto";
import * as Clipboard from "expo-clipboard";
import * as Sharing from "expo-sharing";

import { File, Paths } from "expo-file-system";

import { COLORS } from "../constants/colors";

// Generate a demo recovery code.

function generateRecoveryCode(): string {
  const bytes = Crypto.getRandomBytes(24);

  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0")
  )
    .join("")
    .toUpperCase();

  return hex.match(/.{1,8}/g)!.join("-");
}

export default function RecoveryKey() {
  const [recoveryCode] = useState(generateRecoveryCode);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // Copy recovery code.

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(recoveryCode);
      setCopied(true);
    } catch {
      Alert.alert(
        "Copy failed",
        "Please copy the code manually."
      );
    }
  };

  // Save or share demo recovery code.

  const downloadCode = async () => {
    let file: File | undefined;

    try {
      const available =
        await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "Not available",
          "File sharing is unavailable on this device."
        );
        return;
      }

      file = new File(
        Paths.cache,
        "kavach-recovery-code.txt"
      );

      file.create({ overwrite: true });

      file.write(
        "KAVACH - RECOVERY CODE\n\n" +
          recoveryCode +
          "\n\nKeep this code private.\n" +
          "Demo only: vault recovery is not enabled."
      );

      await Sharing.shareAsync(file.uri, {
        mimeType: "text/plain",
        dialogTitle: "Save Kavach recovery code",
      });
    } catch {
      Alert.alert(
        "Error",
        "Unable to export the recovery code."
      );
    } finally {
      try {
        if (file?.exists) {
          file.delete();
        }
      } catch {
        // Temporary file cleanup failed.
      }
    }
  };

  const continueToVault = () => {
    if (saved) {
      router.replace("/dashboard");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}

        <View style={styles.header}>
          <Pressable
            style={styles.logoContainer}
            onPress={() => router.replace("/login")}
            accessibilityRole="button"
            accessibilityLabel="Back to login"
          >
            <LockKeyhole
              size={20}
              color={COLORS.gold}
            />

            <Text style={styles.logo}>
              kavach
              <Text style={styles.gold}>.</Text>
            </Text>
          </Pressable>

          <Text style={styles.headerLabel}>
            03 / SECURE YOUR ACCESS
          </Text>
        </View>

        {/* Key Icon */}

        <View style={styles.iconOuter}>
          <View style={styles.iconInner}>
            <KeyRound
              size={30}
              color={COLORS.gold}
              strokeWidth={1.5}
            />
          </View>
        </View>

        {/* Heading */}

        <Text style={styles.overline}>
          ONE MORE STEP
        </Text>

        <Text style={styles.heading}>
          Your safety net.
        </Text>

        <Text style={styles.goldHeading}>
          Only yours.
        </Text>

        <Text style={styles.description}>
          Save this recovery code somewhere private.
          When vault recovery is enabled, your recovery
          credentials will help you regain access if
          you forget your master password.
        </Text>

        {/* Recovery Code */}

        <View style={styles.codeBox}>
          <Text style={styles.codeLabel}>
            YOUR RECOVERY CODE
          </Text>

          <Text
            selectable
            style={styles.recoveryCode}
          >
            {recoveryCode}
          </Text>

          <View style={styles.actions}>
            <Pressable
              style={styles.actionButton}
              onPress={copyCode}
              accessibilityRole="button"
            >
              {copied ? (
                <Check
                  size={16}
                  color={COLORS.primary}
                />
              ) : (
                <Copy
                  size={16}
                  color={COLORS.primary}
                />
              )}

              <Text style={styles.actionText}>
                {copied ? "Copied" : "Copy code"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionButton}
              onPress={downloadCode}
              accessibilityRole="button"
            >
              <Download
                size={16}
                color={COLORS.primary}
              />

              <Text style={styles.actionText}>
                Save / Share
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Security Warning */}

        <View style={styles.warning}>
          <ShieldCheck
            size={24}
            color={COLORS.gold}
          />

          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>
              Keep this code safe.
            </Text>

            <Text style={styles.warningText}>
              Don't share it, email it to yourself,
              or store it in an unprotected location.
            </Text>
          </View>
        </View>

        {/* Confirmation Checkbox */}

        <Pressable
          style={styles.confirmContainer}
          onPress={() => setSaved((previous) => !previous)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: saved }}
        >
          <View
            style={[
              styles.checkbox,
              saved && styles.checkedBox,
            ]}
          >
            {saved && (
              <Check
                size={15}
                color={COLORS.buttonText}
              />
            )}
          </View>

          <Text style={styles.confirmText}>
            I have saved my recovery code somewhere safe.
          </Text>
        </Pressable>

        {/* Continue Button */}

        <Pressable
          style={[
            styles.continueButton,
            !saved && styles.disabledButton,
          ]}
          disabled={!saved}
          onPress={continueToVault}
          accessibilityRole="button"
          accessibilityState={{ disabled: !saved }}
        >
          <Text style={styles.continueText}>
            Continue to my vault
          </Text>

          <ArrowUpRight
            size={20}
            color={COLORS.buttonText}
          />
        </Pressable>

        {/* Demo Notice */}

        <Text style={styles.footnote}>
          This is a setup demonstration. Real recovery
          protection will be enabled with vault encryption.
        </Text>

        <Text style={styles.footer}>
          KAVACH / KEEP WHAT MATTERS
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: "center",
  },

  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  logo: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 28,
    color: COLORS.primary,
  },

  gold: {
    color: COLORS.gold,
  },

  headerLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 8,
    letterSpacing: 0.8,
    color: "#8b805e",
    flexShrink: 1,
    textAlign: "right",
  },

  iconOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  iconInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1,
    borderColor: "#d7c7a3",
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  overline: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 2.5,
    color: COLORS.gold,
    marginBottom: 10,
  },

  heading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 30,
    lineHeight: 38,
    color: COLORS.primary,
    textAlign: "center",
  },

  goldHeading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 30,
    lineHeight: 38,
    color: COLORS.gold,
    textAlign: "center",
  },

  description: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    lineHeight: 20,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 20,
    maxWidth: 400,
  },

  codeBox: {
    width: "100%",
    maxWidth: 420,
    borderWidth: 1,
    borderColor: "#d8c8a7",
    backgroundColor: "#f3efe5",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },

  codeLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.gold,
  },

  recoveryCode: {
    fontFamily: "DMSans_700Bold",
    fontSize: 17,
    lineHeight: 26,
    letterSpacing: 1,
    color: COLORS.primary,
    textAlign: "center",
    marginVertical: 16,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },

  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d8c8a7",
    borderRadius: 8,
    minHeight: 42,
    gap: 6,
  },

  actionText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
  },

  warning: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#f1ede3",
    borderRadius: 10,
    padding: 14,
    width: "100%",
    maxWidth: 420,
    marginTop: 16,
  },

  warningContent: {
    flex: 1,
  },

  warningTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.primary,
    marginBottom: 4,
  },

  warningText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },

  confirmContainer: {
    width: "100%",
    maxWidth: 420,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    marginTop: 12,
    marginBottom: 10,
    gap: 10,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  checkedBox: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  confirmText: {
    flex: 1,
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
  },

  continueButton: {
    width: "100%",
    maxWidth: 420,
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: COLORS.button,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  disabledButton: {
    opacity: 0.45,
  },

  continueText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: COLORS.buttonText,
  },

  footnote: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    color: COLORS.muted,
    marginTop: 14,
  },

  footer: {
    fontFamily: "DMSans_500Medium",
    fontSize: 8,
    letterSpacing: 1.5,
    color: COLORS.gold,
    marginTop: 20,
    marginBottom: 8,
  },
});
