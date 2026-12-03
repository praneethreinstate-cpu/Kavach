import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Modal, Alert, KeyboardAvoidingView, Platform, BackHandler, AppState } from "react-native";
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
  ChevronRight,
  X,
  Mail,
  Code as Github,
  Camera as Instagram,
  Tv,
  Lock,
} from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import * as Crypto from "expo-crypto";
import { COLORS } from "../constants/colors";
import { useVault, type PasswordEntry } from "../context/VaultContext";

const EMAIL_PROVIDERS = ["Gmail", "Outlook", "Yahoo Mail", "iCloud Mail", "Proton Mail", "Other Email"] as const;

function AccountIcon({ website, size = 23 }: { website: string; size?: number }) {
  const name = website.trim().toLowerCase();
  const Icon = /^(gmail|google mail|outlook|yahoo mail|icloud mail|proton mail|other email|email)$/.test(name) ? Mail
    : name === "github" ? Github : name === "instagram" ? Instagram : name === "netflix" ? Tv : KeyRound;
  return <Icon size={size} color={COLORS.gold} />;
}

export default function PasswordVault() {
  const { passwords, setPasswords, addRecentlyViewed, removeRecentlyViewed, plan, planConfig, canAddPassword } = useVault();
  const [providerOpen, setProviderOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showFormPassword, setShowFormPassword] = useState(false);
  const selected = passwords.find(entry => entry.id === selectedId);
  const query = search.trim().toLowerCase();
  const filtered = passwords.filter(entry => entry.website.toLowerCase().includes(query) || entry.username.toLowerCase().includes(query));

  const closeDetails = useCallback(() => {
    setRevealed(false);
    setSelectedId(null);
  }, []);

  useFocusEffect(useCallback(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (selectedId) { closeDetails(); return true; }
      return false;
    });
    const app = AppState.addEventListener("change", state => {
      if (state !== "active") { setRevealed(false); setShowFormPassword(false); }
    });
    return () => { back.remove(); app.remove(); setRevealed(false); setShowFormPassword(false); };
  }, [selectedId, closeDetails]));

  const openDetails = (entry: PasswordEntry) => {
    setRevealed(false);
    setSelectedId(entry.id);
    addRecentlyViewed({ id: entry.id, website: entry.website, username: entry.username });
  };
  const closeForm = () => {
    setProviderOpen(false); setModalOpen(false); setEditingId(null); setWebsite(""); setUsername(""); setPassword(""); setShowFormPassword(false);
  };
  const showLimit = () => {
    Alert.alert("Plan limit reached", `Your ${plan} plan allows ${planConfig.passwordLimit} saved password(s). Upgrade to save more.`, [
      { text: "Cancel", style: "cancel" },
      { text: "View Plans", onPress: () => { closeForm(); router.push("/plans"); } },
    ]);
  };
  const openForm = (entry?: PasswordEntry) => {
    if (!entry && !canAddPassword) { showLimit(); return; }
    setProviderOpen(false);
    setRevealed(false); setEditingId(entry?.id ?? null);
    setWebsite(entry?.website ?? ""); setUsername(entry?.username ?? ""); setPassword(entry?.password ?? "");
    setShowFormPassword(false); setModalOpen(true);
  };
  const save = () => {
    if (!editingId && !canAddPassword) { showLimit(); return; }
    if (planConfig.emailOnly && (!EMAIL_PROVIDERS.some(provider => provider === website) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username.trim()))) {
      Alert.alert("Email credentials only", "Select an email provider and enter a valid email address. Upgrade for other accounts."); return;
    }
    if (!website.trim() || !username.trim() || !password.trim()) {
      Alert.alert("Missing details", "Enter website, username and password."); return;
    }
    const entry: PasswordEntry = { id: editingId ?? Crypto.randomUUID(), website: website.trim(), username: username.trim(), password };
    if (editingId) {
      setPasswords(previous => previous.map(item => item.id === editingId ? entry : item));
      removeRecentlyViewed(editingId);
      addRecentlyViewed({ id: entry.id, website: entry.website, username: entry.username });
    } else {
      setPasswords(previous => previous.length < planConfig.passwordLimit ? [entry, ...previous] : previous); setSearch("");
    }
    setRevealed(false); closeForm();
  };
  const copy = async (value: string, label: string) => {
    try { await Clipboard.setStringAsync(value); Alert.alert("Copied", `${label} copied to clipboard.`); }
    catch { Alert.alert("Copy failed", "Unable to access the clipboard."); }
  };
  const remove = (entry: PasswordEntry) => {
    Alert.alert("Delete password", `Remove the saved login for ${entry.website}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
        setPasswords(previous => previous.filter(item => item.id !== entry.id));
        removeRecentlyViewed(entry.id); closeDetails();
      } },
    ]);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.topbar}>
        <Pressable style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Go back" onPress={() => selected ? closeDetails() : router.back()}><ArrowLeft size={23} color={COLORS.primary} /></Pressable>
        <Text style={styles.topTitle}>{selected ? "Password Details" : "Password Vault"}</Text>
        <ShieldCheck size={22} color={COLORS.gold} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {!selected ? <>
          <Text style={styles.eyebrow}>YOUR PRIVATE VAULT</Text>
          <View style={styles.headingRow}>
            <Text style={styles.heading}>Password Vault</Text>
            <Pressable style={styles.plus} onPress={() => openForm()} accessibilityRole="button" accessibilityLabel="Add password"><Plus size={24} color={COLORS.buttonText} /></Pressable>
          </View>
          <Text style={styles.subtitle}>Manage your saved passwords.</Text>
          <Pressable style={styles.planInfo} onPress={() => router.push("/plans")} accessibilityRole="button" accessibilityLabel="Manage subscription">
            <Lock size={16} color={COLORS.gold} /><View style={styles.flex}><Text style={styles.name}>{plan} Plan</Text><Text style={styles.subtitle}>{passwords.length} / {planConfig.passwordLimit === Infinity ? "Unlimited" : planConfig.passwordLimit} passwords{planConfig.emailOnly ? " · Email only" : ""}</Text></View><ChevronRight size={18} color={COLORS.gold} />
          </Pressable>
          <View style={styles.search}><Search size={19} color={COLORS.muted} /><TextInput style={styles.input} placeholder="Search passwords..." placeholderTextColor={COLORS.muted} value={search} onChangeText={setSearch} accessibilityLabel="Search passwords" autoCapitalize="none" /></View>
          <Text style={styles.eyebrow}>SAVED PASSWORDS</Text>
          {filtered.map(entry => <Pressable key={entry.id} style={styles.card} onPress={() => openDetails(entry)} accessibilityRole="button" accessibilityLabel={`Open ${entry.website} password details`}>
            <View style={styles.keyIcon}><AccountIcon website={entry.website} /></View>
            <View style={styles.flex}><Text style={styles.name} numberOfLines={1}>{entry.website}</Text><Text style={styles.subtitle} numberOfLines={1}>{entry.username}</Text></View>
            <ChevronRight size={19} color={COLORS.gold} />
          </Pressable>)}
          {filtered.length === 0 && <Text style={styles.empty}>{query ? "No passwords found." : "No saved passwords. Tap + to add one."}</Text>}
        </> : <>
          <View style={styles.detailHeader}><View style={styles.bigIcon}><AccountIcon website={selected.website} size={34} /></View><Text style={styles.heading}>{selected.website}</Text><Text style={styles.subtitle}>Saved login credentials</Text></View>
          <Text style={styles.eyebrow}>WEBSITE</Text>
          <View style={styles.field}><Text style={styles.value}>{selected.website}</Text></View>
          <Text style={styles.eyebrow}>USERNAME / EMAIL</Text>
          <View style={styles.field}><Text style={styles.value}>{selected.username}</Text><Pressable style={styles.iconButton} accessibilityLabel="Copy username" accessibilityRole="button" onPress={() => copy(selected.username, "Username")}><Copy size={19} color={COLORS.primary} /></Pressable></View>
          <Text style={styles.eyebrow}>PASSWORD</Text>
          <View style={styles.field}><Text style={styles.value}>{revealed ? selected.password : "••••••••••••"}</Text><Pressable style={styles.iconButton} accessibilityRole="button" accessibilityLabel={revealed ? "Hide password" : "Show password"} onPress={() => setRevealed(value => !value)}>{revealed ? <EyeOff size={20} color={COLORS.primary} /> : <Eye size={20} color={COLORS.primary} />}</Pressable><Pressable style={styles.iconButton} accessibilityLabel="Copy password" accessibilityRole="button" onPress={() => copy(selected.password, "Password")}><Copy size={19} color={COLORS.primary} /></Pressable></View>
          <View style={styles.actions}><Pressable style={styles.primary} accessibilityRole="button" onPress={() => openForm(selected)}><Pencil size={17} color={COLORS.buttonText} /><Text style={styles.primaryText}>Edit</Text></Pressable><Pressable style={styles.danger} accessibilityRole="button" onPress={() => remove(selected)}><Trash2 size={17} color="#a35b4f" /><Text style={styles.dangerText}>Delete</Text></Pressable></View>
        </>}
        <Text style={styles.footer}>Frontend demo — passwords are not encrypted or permanently stored. Use dummy credentials only.</Text>
      </ScrollView>
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={closeForm}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalScroll}>
            <View style={styles.modalCard}>
              <View style={styles.headingRow}><Text style={styles.modalTitle}>{editingId ? "Edit password" : "Add password"}</Text><Pressable style={styles.iconButton} accessibilityLabel="Close form" accessibilityRole="button" onPress={closeForm}><X size={22} color={COLORS.primary} /></Pressable></View>
              {planConfig.emailOnly ? <>
                <Text style={styles.eyebrow}>EMAIL PROVIDER</Text>
                <Pressable style={styles.field} onPress={() => setProviderOpen(value => !value)} accessibilityRole="button" accessibilityLabel="Select email provider"><Text style={styles.value}>{website || "Select email provider"}</Text><ChevronRight size={18} color={COLORS.gold} /></Pressable>
                {providerOpen && <View style={styles.providerList}>{EMAIL_PROVIDERS.map(provider => <Pressable key={provider} style={styles.providerOption} onPress={() => { setWebsite(provider); setProviderOpen(false); }} accessibilityRole="button"><Text style={styles.name}>{provider}</Text></Pressable>)}</View>}
              </> : <><Text style={styles.eyebrow}>WEBSITE</Text><TextInput style={styles.formInput} value={website} onChangeText={setWebsite} placeholder="Website or app" placeholderTextColor={COLORS.muted} autoCapitalize="none" accessibilityLabel="Website" /></>}
              <Text style={styles.eyebrow}>{planConfig.emailOnly ? "EMAIL ADDRESS" : "USERNAME / EMAIL"}</Text><TextInput keyboardType={planConfig.emailOnly ? "email-address" : "default"} style={styles.formInput} value={username} onChangeText={setUsername} placeholder={planConfig.emailOnly ? "Enter email address" : "Username or email"} placeholderTextColor={COLORS.muted} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Username" />
              <Text style={styles.eyebrow}>PASSWORD</Text><View style={styles.field}><TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Demo password" placeholderTextColor={COLORS.muted} secureTextEntry={!showFormPassword} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Password" /><Pressable style={styles.iconButton} accessibilityRole="button" accessibilityLabel={showFormPassword ? "Hide form password" : "Show form password"} onPress={() => setShowFormPassword(value => !value)}>{showFormPassword ? <EyeOff size={20} color={COLORS.primary} /> : <Eye size={20} color={COLORS.primary} />}</Pressable></View>
              <View style={styles.actions}><Pressable style={styles.cancel} onPress={closeForm} accessibilityRole="button"><Text style={styles.name}>Cancel</Text></Pressable><Pressable style={styles.primary} onPress={save} accessibilityRole="button"><Text style={styles.primaryText}>Save</Text></Pressable></View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  planInfo: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#f1ede3", borderRadius: 9, padding: 12, marginTop: 15 },
  providerList: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, marginBottom: 18 },
  providerOption: { padding: 12, minHeight: 44 },
  safe: { flex: 1, backgroundColor: COLORS.background },
  topbar: { minHeight: 60, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  topTitle: { flex: 1, fontFamily: "DMSans_600SemiBold", fontSize: 15, color: COLORS.primary },
  content: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontFamily: "DMSans_700Bold", fontSize: 10, letterSpacing: 1.4, color: COLORS.gold, marginBottom: 8 },
  headingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  heading: { flexShrink: 1, fontFamily: "PlayfairDisplay_400Regular", fontSize: 28, color: COLORS.primary },
  subtitle: { fontFamily: "DMSans_400Regular", fontSize: 12, lineHeight: 19, color: COLORS.muted, marginTop: 4 },
  plus: { width: 44, height: 44, borderRadius: 9, backgroundColor: COLORS.button, alignItems: "center", justifyContent: "center" },
  search: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, paddingHorizontal: 12, minHeight: 46, marginVertical: 20 },
  input: { flex: 1, minWidth: 0, fontFamily: "DMSans_400Regular", fontSize: 14, color: COLORS.primary, paddingVertical: 12 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, marginBottom: 10 },
  keyIcon: { width: 43, height: 43, borderRadius: 9, backgroundColor: "#f1ede3", alignItems: "center", justifyContent: "center" },
  flex: { flex: 1, minWidth: 0 },
  name: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: COLORS.primary },
  empty: { fontFamily: "DMSans_400Regular", fontSize: 13, color: COLORS.muted, textAlign: "center", paddingVertical: 25 },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  detailHeader: { alignItems: "center", gap: 6, marginBottom: 28, paddingVertical: 12 },
  bigIcon: { width: 66, height: 66, borderRadius: 15, backgroundColor: "#f1ede3", alignItems: "center", justifyContent: "center", marginBottom: 5 },
  field: { minHeight: 50, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, paddingHorizontal: 12, marginBottom: 18 },
  value: { flex: 1, fontFamily: "DMSans_500Medium", fontSize: 14, color: COLORS.primary, paddingVertical: 12 },
  actions: { flexDirection: "row", gap: 10, marginTop: 8 },
  primary: { flex: 1, minHeight: 46, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.button, borderRadius: 9 },
  primaryText: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: COLORS.buttonText },
  danger: { flex: 1, minHeight: 46, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#a35b4f", borderRadius: 9 },
  dangerText: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: "#a35b4f" },
  footer: { marginTop: 25, fontFamily: "DMSans_400Regular", fontSize: 11, lineHeight: 17, color: COLORS.muted },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  modalScroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  modalCard: { width: "100%", maxWidth: 420, alignSelf: "center", backgroundColor: COLORS.background, borderRadius: 14, padding: 20 },
  modalTitle: { fontFamily: "PlayfairDisplay_400Regular", fontSize: 23, color: COLORS.primary, marginBottom: 12 },
  formInput: { minHeight: 46, borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, paddingHorizontal: 12, fontFamily: "DMSans_400Regular", fontSize: 14, color: COLORS.primary, marginBottom: 18 },
  cancel: { flex: 1, minHeight: 46, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 9 },
});
