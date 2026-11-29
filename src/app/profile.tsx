
import { router } from "expo-router";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  ArrowLeft,
  UserRound,
  Mail,
  AtSign,
  ShieldCheck,
} from "lucide-react-native";

import { COLORS } from "../constants/colors";

export default function Profile() {
  const profile = {
    name: "Kavach User",
    username: "admin",
    email: "demo@example.com",
  };

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header */}

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Go back"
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
          / Profile
        </Text>

        <UserRound
          size={22}
          color={COLORS.gold}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>
          YOUR IDENTITY
        </Text>

        <Text style={styles.heading}>
          My profile.
        </Text>

        <Text style={styles.subtitle}>
          Your account information.
        </Text>

        {/* Profile Card */}

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initials}
            </Text>
          </View>

          <Text style={styles.profileName}>
            {profile.name}
          </Text>

          <Text style={styles.profileEmail}>
            {profile.email}
          </Text>

          <View style={styles.accountBadge}>
            <Text style={styles.accountText}>
              DEMO ACCOUNT
            </Text>
          </View>
        </View>

        {/* Personal Information */}

        <Text style={styles.sectionTitle}>
          Personal information
        </Text>

        <Text style={styles.label}>
          Full name
        </Text>

        <View style={styles.infoContainer}>
          <UserRound
            size={19}
            color={COLORS.gold}
          />

          <Text style={styles.infoText}>
            {profile.name}
          </Text>
        </View>

        <Text style={styles.label}>
          Username
        </Text>

        <View style={styles.infoContainer}>
          <AtSign
            size={19}
            color={COLORS.gold}
          />

          <Text style={styles.infoText}>
            {profile.username}
          </Text>
        </View>

        <Text style={styles.label}>
          Email address
        </Text>

        <View style={styles.infoContainer}>
          <Mail
            size={19}
            color={COLORS.gold}
          />

          <Text style={styles.infoText}>
            {profile.email}
          </Text>
        </View>

        {/* Account Information */}

        <View style={styles.notice}>
          <ShieldCheck
            size={24}
            color={COLORS.gold}
          />

          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>
              Your identity. Your control.
            </Text>

            <Text style={styles.noticeText}>
              Your account information will be
              synchronized after backend integration.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          KAVACH / YOUR KEY. YOUR WORLD.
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
    backgroundColor: COLORS.secondary,
    borderRadius: 14,
    alignItems: "center",
    padding: 24,
    marginTop: 22,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#e5ddcb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  avatarText: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 29,
    color: COLORS.primary,
  },

  profileName: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 24,
    color: COLORS.background,
    textAlign: "center",
  },

  profileEmail: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: "#ded8ca",
    marginTop: 6,
    textAlign: "center",
  },

  accountBadge: {
    borderWidth: 1,
    borderColor: "#ad8c4580",
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 6,
    marginTop: 14,
  },

  accountText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    letterSpacing: 1.5,
    color: "#d8c394",
  },

  sectionTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 23,
    color: COLORS.primary,
    marginTop: 26,
    marginBottom: 8,
  },

  label: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 14,
    marginBottom: 7,
  },

  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 12,
  },

  infoText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: COLORS.primary,
  },

  notice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1ede3",
    padding: 15,
    borderRadius: 10,
    gap: 12,
    marginTop: 25,
  },

  noticeContent: {
    flex: 1,
  },

  noticeTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.primary,
  },

  noticeText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: 5,
  },

  footer: {
    fontFamily: "DMSans_500Medium",
    fontSize: 9,
    letterSpacing: 1.5,
    color: COLORS.gold,
    textAlign: "center",
    marginTop: 24,
  },
});
