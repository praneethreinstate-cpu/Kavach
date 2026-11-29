
import { useState } from "react";
import { router } from "expo-router";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  ArrowLeft,
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  Pencil,
  Trash2,
  KeyRound,
  ShieldCheck,
  X,
  LockKeyhole,
} from "lucide-react-native";

import * as Clipboard from "expo-clipboard";
import * as Crypto from "expo-crypto";

import { COLORS } from "../constants/colors";

type PasswordEntry = {
  id: string;
  website: string;
  username: string;
  password: string;
};

const samplePasswords: PasswordEntry[] = [
  {
    id: "1",
    website: "Google",
    username: "demo@example.com",
    password: "DemoGoogle123!",
  },
  {
    id: "2",
    website: "GitHub",
    username: "demo-user",
    password: "DemoGithub123!",
  },
  {
    id: "3",
    website: "Netflix",
    username: "demo@example.com",
    password: "DemoNetflix123!",
  },
];

export default function PasswordVault() {
  const [passwords, setPasswords] =
    useState<PasswordEntry[]>(samplePasswords);

  const [search, setSearch] = useState("");

  const [visibleIds, setVisibleIds] =
    useState<string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  // Search passwords

  const filteredPasswords = passwords.filter(
    (entry) =>
      entry.website
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      entry.username
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // Show or hide saved password

  const togglePassword = (id: string) => {
    setVisibleIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // Copy password

  const copyPassword = async (value: string) => {
    try {
      await Clipboard.setStringAsync(value);

      Alert.alert(
        "Copied",
        "Demo password copied to clipboard."
      );
    } catch {
      Alert.alert(
        "Error",
        "Unable to copy password."
      );
    }
  };

  // Reset form

  const resetForm = () => {
    setEditingId(null);
    setWebsite("");
    setUsername("");
    setPassword("");
    setShowPassword(false);
    setModalOpen(false);
  };

  const openEdit = (entry: PasswordEntry) => {
    setEditingId(entry.id);
    setWebsite(entry.website);
    setUsername(entry.username);
    setPassword(entry.password);
    setShowPassword(false);
    setVisibleIds((previous) => previous.filter((id) => id !== entry.id));
    setModalOpen(true);
  };

  // Add or update password

  const handleAddPassword = () => {
    if (
      !website.trim() ||
      !username.trim() ||
      !password
    ) {
      Alert.alert(
        "Required fields",
        "Please fill all fields."
      );
      return;
    }

    const newEntry: PasswordEntry = {
      id: editingId ?? Crypto.randomUUID(),
      website: website.trim(),
      username: username.trim(),
      password,
    };

    setPasswords((previous) =>
      editingId === null
        ? [newEntry, ...previous]
        : previous.map((entry) => entry.id === editingId ? newEntry : entry)
    );

    resetForm();
  };

  // Delete password

  const deletePassword = (id: string) => {
    Alert.alert(
      "Delete password",
      "Remove this saved credential?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setPasswords((previous) =>
              previous.filter(
                (entry) => entry.id !== id
              )
            );

            setVisibleIds((previous) =>
              previous.filter(
                (item) => item !== id
              )
            );
          },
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
          / Passwords
        </Text>

        <View style={styles.headerIcon}>
          <KeyRound
            size={19}
            color={COLORS.gold}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Heading */}

        <Text style={styles.eyebrow}>
          YOUR DIGITAL KEYS
        </Text>

        <Text style={styles.heading}>
          Password Vault.
        </Text>

        <Text style={styles.subtitle}>
          Everything you need, in one place.
        </Text>

        {/* Add Password */}

        <Pressable
          style={styles.addButton}
          onPress={() => { resetForm(); setModalOpen(true); }}
        >
          <Plus
            size={21}
            color={COLORS.buttonText}
          />

          <Text style={styles.buttonText}>
            Add Password
          </Text>
        </Pressable>

        {/* Statistics */}

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <KeyRound
              size={21}
              color={COLORS.gold}
            />

            <Text style={styles.statLabel}>
              Saved passwords
            </Text>

            <Text style={styles.statValue}>
              {passwords.length}
            </Text>
          </View>

          <View style={styles.statCard}>
            <ShieldCheck
              size={21}
              color={COLORS.gold}
            />

            <Text style={styles.statLabel}>
              Storage mode
            </Text>

            <Text style={styles.statValue}>
              Demo
            </Text>
          </View>
        </View>

        {/* Search */}

        <View style={styles.searchBox}>
          <Search
            size={19}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.input}
            placeholder="Search passwords..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Search passwords"
          />
        </View>

        <Text style={styles.sectionTitle}>
          Saved credentials
        </Text>

        {/* Password Cards */}

        {filteredPasswords.map((entry) => (
          <View
            key={entry.id}
            style={styles.passwordCard}
          >
            <View style={styles.cardTop}>
              <View style={styles.websiteIcon}>
                <Text style={styles.websiteInitial}>
                  {entry.website.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.cardDetails}>
                <Text style={styles.websiteName}>
                  {entry.website}
                </Text>

                <Text
                  style={styles.username}
                  numberOfLines={1}
                >
                  {entry.username}
                </Text>

                <Text style={styles.passwordText}>
                  {visibleIds.includes(entry.id)
                    ? entry.password
                    : "••••••••••"}
                </Text>
              </View>
            </View>

            {/* Password Actions */}

            <View style={styles.cardActions}>
              <Pressable
                style={styles.actionButton}
                onPress={() =>
                  togglePassword(entry.id)
                }
                accessibilityLabel={
                  visibleIds.includes(entry.id)
                    ? "Hide password"
                    : "Show password"
                }
              >
                {visibleIds.includes(entry.id) ? (
                  <EyeOff
                    size={18}
                    color={COLORS.primary}
                  />
                ) : (
                  <Eye
                    size={18}
                    color={COLORS.primary}
                  />
                )}
              </Pressable>

              <Pressable
                style={styles.actionButton}
                onPress={() => openEdit(entry)}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${entry.website} credential`}
              >
                <Pencil size={18} color={COLORS.gold} />
              </Pressable>

              <Pressable
                style={styles.actionButton}
                onPress={() =>
                  copyPassword(entry.password)
                }
                accessibilityLabel="Copy password"
              >
                <Copy
                  size={18}
                  color={COLORS.primary}
                />
              </Pressable>

              <Pressable
                style={styles.actionButton}
                onPress={() =>
                  deletePassword(entry.id)
                }
                accessibilityLabel="Delete password"
              >
                <Trash2
                  size={18}
                  color="#a35b4f"
                />
              </Pressable>
            </View>
          </View>
        ))}

        {/* Empty State */}

        {filteredPasswords.length === 0 && (
          <View style={styles.emptyState}>
            <LockKeyhole
              size={38}
              color={COLORS.gold}
            />

            <Text style={styles.sectionTitle}>
              No passwords found
            </Text>

            <Text style={styles.subtitle}>
              Add a password or try another search.
            </Text>
          </View>
        )}

        {/* Security Notice */}

        <View style={styles.notice}>
          <ShieldCheck
            size={24}
            color={COLORS.gold}
          />

          <Text style={styles.noticeText}>
            Demo vault only. Passwords are temporarily
            held in memory and are not encrypted.
            Do not enter real credentials.
          </Text>
        </View>
      </ScrollView>

      {/* Add Password Modal */}

      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={resetForm}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId === null ? "Add password." : "Edit credential."}
                </Text>

                <Pressable
                  onPress={resetForm}
                  accessibilityLabel="Close form"
                >
                  <X
                    size={23}
                    color={COLORS.primary}
                  />
                </Pressable>
              </View>

              <Text style={styles.subtitle}>
                {editingId === null ? "Add a sample credential to your vault." : "Update your sample username, website or password."}
              </Text>

              <Text style={styles.label}>
                Website or application
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="e.g. Google"
                placeholderTextColor={COLORS.muted}
                value={website}
                onChangeText={setWebsite}
              />

              <Text style={styles.label}>
                Username or email
              </Text>

              <TextInput
                style={styles.formInput}
                placeholder="demo@example.com"
                placeholderTextColor={COLORS.muted}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={styles.label}>
                Password
              </Text>

              <View style={styles.passwordInput}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter demo password"
                  placeholderTextColor={COLORS.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Pressable
                  onPress={() =>
                    setShowPassword(!showPassword)
                  }
                  accessibilityLabel={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff
                      size={20}
                      color={COLORS.muted}
                    />
                  ) : (
                    <Eye
                      size={20}
                      color={COLORS.muted}
                    />
                  )}
                </Pressable>
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={resetForm}
                >
                  <Text style={styles.cancelText}>
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={handleAddPassword}
                >
                  <Text style={styles.buttonText}>
                    {editingId === null ? "Save Password" : "Save Changes"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 20,
    minHeight: 60,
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

  headerIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 30,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
    marginTop: 6,
  },

  addButton: {
    backgroundColor: COLORS.button,
    borderRadius: 10,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 20,
  },

  buttonText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.buttonText,
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },

  statCard: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    gap: 8,
  },

  statLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
  },

  statValue: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 25,
    color: COLORS.primary,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    minHeight: 46,
    marginTop: 22,
  },

  input: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.primary,
    paddingVertical: 12,
  },

  sectionTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 23,
    color: COLORS.primary,
    marginTop: 22,
    marginBottom: 12,
  },

  passwordCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  websiteIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
  },

  websiteInitial: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 25,
    color: COLORS.gold,
  },

  cardDetails: {
    flex: 1,
  },

  websiteName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: COLORS.primary,
  },

  username: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },

  passwordText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 6,
  },

  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 10,
  },

  actionButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyState: {
    paddingVertical: 30,
    alignItems: "center",
  },

  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#f1ede3",
    borderRadius: 10,
    marginTop: 12,
  },

  noticeText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  modalScroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },

  modalCard: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 22,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  modalTitle: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 26,
    color: COLORS.primary,
  },

  label: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 18,
    marginBottom: 7,
  },

  formInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    minHeight: 46,
    paddingHorizontal: 12,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.primary,
  },

  passwordInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    minHeight: 46,
    paddingHorizontal: 12,
    gap: 10,
  },

  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },

  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  cancelText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: COLORS.primary,
  },

  saveButton: {
    flex: 1.5,
    minHeight: 46,
    backgroundColor: COLORS.button,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
});
