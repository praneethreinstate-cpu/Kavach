
import { useState } from "react";
import { router } from "expo-router";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  ArrowLeft,
  UserRound,
  LockKeyhole,
  Fingerprint,
  Timer,
  KeyRound,
  Bell,
  Palette,
  Info,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Settings as SettingsIcon,
} from "lucide-react-native";

import { COLORS } from "../constants/colors";

type SettingsRowProps = {
  icon: typeof UserRound;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  value?: boolean;
  onToggle?: (value: boolean) => void;
};

function SettingsRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  value,
  onToggle,
}: SettingsRowProps) {
  return (
    <Pressable
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.iconBox}>
        <Icon size={20} color={COLORS.gold} />
      </View>

      <View style={styles.rowContent}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        {subtitle && (
          <Text style={styles.rowSubtitle}>
            {subtitle}
          </Text>
        )}
      </View>

      {onToggle ? (
        <Switch
          value={value ?? false}
          onValueChange={onToggle}
          trackColor={{
            false: COLORS.border,
            true: COLORS.secondary,
          }}
          thumbColor={COLORS.background}
        />
      ) : (
        <ChevronRight
          size={19}
          color={COLORS.muted}
        />
      )}
    </Pressable>
  );
}

export default function Settings() {
  const [notifications, setNotifications] =
    useState(false);

  const [autoLock, setAutoLock] =
    useState("5 minutes");

  const [appearance, setAppearance] =
    useState("Classic");

  const handleChangePassword = () => {
    Alert.alert(
      "Change master password",
      "Available after secure authentication is connected."
    );
  };

  const handleBiometric = () => {
    Alert.alert(
      "Biometric unlock",
      "Fingerprint authentication is not enabled in this demo."
    );
  };

  const handleAutoLock = () => {
    Alert.alert(
      "Auto-lock preference",
      "Choose your preferred inactivity time. Actual locking is not implemented yet.",
      [
        {
          text: "1 minute",
          onPress: () => setAutoLock("1 minute"),
        },
        {
          text: "5 minutes",
          onPress: () => setAutoLock("5 minutes"),
        },
        {
          text: "15 minutes",
          onPress: () => setAutoLock("15 minutes"),
        },
      ]
    );
  };

  const handleRecovery = () => {
    Alert.alert(
      "Recovery key",
      "Keep your recovery key somewhere safe. Actual vault recovery is not enabled in this demo."
    );
  };

  const handleAppearance = () => {
    Alert.alert(
      "Appearance",
      "The original Kavach theme is currently enabled.",
      [
        {
          text: "Classic",
          onPress: () => setAppearance("Classic"),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Log out",
      "Return to the login screen?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log out",
          style: "destructive",
          onPress: () => router.dismissAll(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header */}

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to dashboard"
          hitSlop={10}
        >
          <ArrowLeft
            size={24}
            color={COLORS.primary}
          />
        </Pressable>

        <Text style={styles.headerLabel}>
          YOUR VAULT
        </Text>

        <Text style={styles.headerText}>
          / Settings
        </Text>

        <SettingsIcon
          size={22}
          color={COLORS.gold}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>
          MAKE IT YOURS
        </Text>

        <Text style={styles.heading}>
          Settings.
        </Text>

        <Text style={styles.subtitle}>
          Your space. Your preferences.
        </Text>

        {/* Profile Card */}

        <Pressable
          style={styles.profileCard}
          onPress={() => router.push("/profile")}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              K
            </Text>
          </View>

          <View style={styles.rowContent}>
            <Text style={styles.profileName}>
              Kavach User
            </Text>

            <Text style={styles.profileSubtitle}>
              Manage your profile
            </Text>
          </View>

          <ChevronRight
            size={22}
            color="#d8c394"
          />
        </Pressable>

        {/* Account and Security */}

        <Text style={styles.sectionLabel}>
          ACCOUNT & SECURITY
        </Text>

        <View style={styles.sectionCard}>
          <SettingsRow
            icon={UserRound}
            title="Edit profile"
            subtitle="Manage personal information"
            onPress={() => router.push("/profile")}
          />

          <SettingsRow
            icon={LockKeyhole}
            title="Change master password"
            subtitle="Not connected"
            onPress={handleChangePassword}
          />

          <SettingsRow
            icon={Fingerprint}
            title="Biometric unlock"
            subtitle="Not enabled"
            onPress={handleBiometric}
          />

          <SettingsRow
            icon={Timer}
            title="Auto-lock"
            subtitle={`${autoLock} · Demo preference`}
            onPress={handleAutoLock}
          />
        </View>

        {/* Recovery */}

        <Text style={styles.sectionLabel}>
          RECOVERY
        </Text>

        <View style={styles.sectionCard}>
          <SettingsRow
            icon={KeyRound}
            title="Recovery key information"
            subtitle="Learn about vault recovery"
            onPress={handleRecovery}
          />
        </View>

        {/* Preferences */}

        <Text style={styles.sectionLabel}>
          PREFERENCES
        </Text>

        <View style={styles.sectionCard}>
          <SettingsRow
            icon={Bell}
            title="Notifications"
            subtitle="Demo preference"
            value={notifications}
            onToggle={setNotifications}
          />

          <SettingsRow
            icon={Palette}
            title="Appearance"
            subtitle={appearance}
            onPress={handleAppearance}
          />
        </View>

        {/* About */}

        <Text style={styles.sectionLabel}>
          ABOUT
        </Text>

        <View style={styles.sectionCard}>
          <SettingsRow
            icon={Info}
            title="App information"
            subtitle="Kavach Mobile · Development version"
            onPress={() =>
              Alert.alert(
                "Kavach Mobile",
                "Your key. Your world.\n\nFrontend demonstration."
              )
            }
          />

          <SettingsRow
            icon={ShieldCheck}
            title="Privacy and security"
            onPress={() =>
              Alert.alert(
                "Privacy and security",
                "This demo does not provide encrypted storage or secure authentication."
              )
            }
          />
        </View>

        {/* Logout */}

        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <LogOut size={20} color="#a35b4f" />

          <Text style={styles.logoutText}>
            Log out
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          KAVACH / YOUR KEY. YOUR WORLD.
        </Text>

        <Text style={styles.demoNotice}>
          Settings are temporary demo preferences.
          Security features are not connected.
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

  header: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    color: COLORS.muted,
  },

  headerText: {
    flex: 1,
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
  },

  container: {
    padding: 20,
    paddingBottom: 30,
  },

  eyebrow: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.gold,
    marginBottom: 8,
  },

  heading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 32,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 6,
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    padding: 18,
    borderRadius: 12,
    gap: 14,
    marginTop: 22,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#e5ddcb",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 25,
    color: COLORS.primary,
  },

  profileName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 16,
    color: COLORS.background,
  },

  profileSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: "#ded8ca",
    marginTop: 5,
  },

  sectionLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 1.7,
    color: COLORS.gold,
    marginTop: 25,
    marginBottom: 10,
  },

  sectionCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: "hidden",
  },

  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 66,
    padding: 12,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },

  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 9,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
  },

  rowContent: {
    flex: 1,
  },

  rowTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.primary,
  },

  rowSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d9b9af",
    borderRadius: 10,
    gap: 10,
    minHeight: 48,
    marginTop: 26,
  },

  logoutText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: "#a35b4f",
  },

  footer: {
    fontFamily: "DMSans_500Medium",
    fontSize: 9,
    letterSpacing: 1.5,
    color: COLORS.gold,
    textAlign: "center",
    marginTop: 24,
  },

  demoNotice: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 18,
  },
});
