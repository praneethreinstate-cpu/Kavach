import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Alert, Switch, Modal, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ArrowLeft, Settings as Gear, LockKeyhole, Fingerprint, Timer, KeyRound, ShieldCheck, ScanLine, History, Smartphone, Bell, Palette, CircleHelp, Headphones, Shield, FileText, Info, ChevronRight, ChevronDown, UserRound, Crown, Check, Lock } from "lucide-react-native";
import { COLORS } from "../constants/colors";
import { useVault } from "../context/VaultContext";

const AUTO_LOCK = ["Immediately", "30 seconds", "1 minute", "5 minutes", "10 minutes"] as const;
const THEMES = ["Light", "Dark", "System"] as const;
type AutoLock = typeof AUTO_LOCK[number];
type Appearance = typeof THEMES[number];

export default function Settings() {
  const { plan, planConfig, passwords, cards, clearRecentlyViewed } = useVault();
  const [autoLock, setAutoLock] = useState<AutoLock>("1 minute");
  const [appearance, setAppearance] = useState<Appearance>("Light");
  const [notifications, setNotifications] = useState(true);
  const [lockMenu, setLockMenu] = useState(false);
  const systemTheme = useColorScheme();
  const dark = appearance === "Dark" || (appearance === "System" && systemTheme === "dark");
  const bg = dark ? "#17271f" : COLORS.background;
  const fg = dark ? "#faf8f3" : COLORS.primary;
  const muted = dark ? "#c4c9bc" : COLORS.muted;
  const border = dark ? "#506052" : COLORS.border;
  const PlanIcon = plan === "Free" ? UserRound : plan === "Pro" ? ShieldCheck : Crown;
  const pending = (name: string) => Alert.alert(name, "Not available in this frontend demo. Integration and testing are required.");
  const clearHistory = () => Alert.alert("Clear recent history?", "Your saved passwords and cards will not be deleted.", [
    { text: "Cancel", style: "cancel" },
    { text: "Clear", style: "destructive", onPress: () => { clearRecentlyViewed(); Alert.alert("History cleared"); } },
  ]);
  const row = (label: string, desc: string, Icon: typeof Gear, action: () => void) => (
    <Pressable style={s.row} onPress={action} accessibilityRole="button">
      <Icon size={21} color={COLORS.gold} />
      <View style={s.flex}><Text style={[s.text, { color: fg }]}>{label}</Text><Text style={[s.desc, { color: muted }]}>{desc}</Text></View>
      <ChevronRight size={17} color={muted} />
    </Pressable>
  );
  const line = () => <View style={[s.line, { backgroundColor: border }]} />;
  const usage = (label: string, count: number, limit: number) => (
    <View style={s.usage}>
      <View style={s.row}><Text style={[s.desc, s.flex, { color: fg }]}>{label}</Text><Text style={[s.text, { color: fg }]}>{limit === Infinity ? `${count} / Unlimited` : `${count} / ${limit}`}</Text></View>
      {Number.isFinite(limit) && limit > 0 && <View style={[s.track, { backgroundColor: border }]}><View style={[s.fill, { width: `${Math.min(count / limit, 1) * 100}%` }]} /></View>}
    </View>
  );
  const cardStyle = [s.card, { borderColor: border }];
  return (
    <SafeAreaView style={[s.safe, { backgroundColor: bg }]}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={[s.top, { borderColor: border }]}>
        <Pressable style={s.iconButton} onPress={() => router.canGoBack() ? router.back() : router.replace("/dashboard")} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={23} color={fg} /></Pressable>
        <Text style={[s.text, s.flex, { color: fg }]}>Settings</Text><Gear size={22} color={COLORS.gold} />
      </View>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <Text style={[s.title, { color: fg }]}>Settings</Text>
        <Text style={[s.desc, { color: muted }]}>Manage your account and preferences.</Text>
        <Text style={s.label}>SUBSCRIPTION</Text>
        <View style={cardStyle}>
          <View style={s.row}><PlanIcon size={30} color={COLORS.gold} /><View style={s.flex}><Text style={[s.planTitle, { color: fg }]}>{plan} Plan</Text><Text style={[s.desc, { color: muted }]}>Current demo subscription</Text></View></View>
          {usage("Passwords used", passwords.length, planConfig.passwordLimit)}
          {planConfig.cardsAllowed ? usage("Card storage", cards.length, planConfig.cardLimit) : <View style={s.row}><Text style={[s.desc, s.flex, { color: fg }]}>Card storage</Text><Lock size={15} color={COLORS.gold}/><Text style={[s.desc, { color: muted }]}>Unavailable</Text></View>}
          <Pressable style={s.primary} onPress={() => router.push("/plans")} accessibilityRole="button"><Text style={s.primaryText}>Manage Plan</Text></Pressable>
        </View>
        <Text style={s.label}>SECURITY</Text>
        <View style={cardStyle}>
          {row("Change Password", "Backend integration required", LockKeyhole, () => pending("Change Password"))}{line()}
          {row("Biometric Unlock", "Unavailable · native integration required", Fingerprint, () => pending("Biometric Unlock"))}{line()}
          <View style={s.row}><Timer size={21} color={COLORS.gold}/><View style={s.flex}><Text style={[s.text, { color: fg }]}>Auto Lock</Text><Text style={[s.desc, { color: muted }]}>Demo preference only — does not lock the vault</Text></View></View>
          <Pressable style={[s.dropdown, { borderColor: border }]} onPress={() => setLockMenu(true)} accessibilityRole="button" accessibilityLabel={`Auto lock preference: ${autoLock}`}><Text style={[s.text, s.flex, { color: fg }]}>{autoLock}</Text><ChevronDown size={18} color={muted}/></Pressable>
          {line()}{row("Recovery Key", "Secure recovery integration required", KeyRound, () => pending("Recovery Key"))}{line()}
          {row("Two-Factor Authentication", "Backend integration required", ShieldCheck, () => pending("Two-Factor Authentication"))}
        </View>
        <Text style={s.label}>PRIVACY</Text>
        <View style={cardStyle}>
          {row("Screenshot Protection", "Unavailable · native integration required", ScanLine, () => pending("Screenshot Protection"))}{line()}
          {row("Clear Recent History", "Remove recently viewed passwords", History, clearHistory)}{line()}
          {row("Active Devices", "Backend integration required", Smartphone, () => pending("Active Devices"))}
        </View>
        <Text style={s.label}>APP PREFERENCES</Text>
        <View style={cardStyle}>
          <View style={s.row}><Bell size={21} color={COLORS.gold}/><View style={s.flex}><Text style={[s.text, { color: fg }]}>Notifications</Text><Text style={[s.desc, { color: muted }]}>Demo preference only</Text></View><Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: "#aaa99f", true: COLORS.gold }} accessibilityLabel="Demo notification preference"/></View>
          {line()}<View style={s.row}><Palette size={21} color={COLORS.gold}/><View style={s.flex}><Text style={[s.text, { color: fg }]}>Appearance</Text><Text style={[s.desc, { color: muted }]}>Settings screen theme preview</Text></View></View>
          <View style={[s.segment, { borderColor: border }]}>{THEMES.map(theme => <Pressable key={theme} style={[s.segmentItem, appearance === theme && { backgroundColor: COLORS.button }]} onPress={() => setAppearance(theme)} accessibilityRole="radio" accessibilityState={{ checked: appearance === theme }}><Text style={[s.text, { color: appearance === theme ? COLORS.buttonText : fg }]}>{theme}</Text></Pressable>)}</View>
        </View>
        <Text style={s.label}>HELP & SUPPORT</Text>
        <View style={cardStyle}>
          {row("Help Center", "Using your demo vault", CircleHelp, () => Alert.alert("Help Center", "Use + to save dummy credentials. View storage limits and switch demo plans in Plans."))}{line()}
          {row("Contact Support", "Contact details pending", Headphones, () => pending("Contact Support"))}{line()}
          {row("Privacy Policy", "Policy pending", Shield, () => pending("Privacy Policy"))}{line()}
          {row("Terms & Conditions", "Terms pending", FileText, () => pending("Terms & Conditions"))}{line()}
          {row("About Kavach", "Frontend prototype", Info, () => Alert.alert("About Kavach", "Kavach mobile frontend prototype. Do not enter real passwords or card information."))}
        </View>
        <View style={s.footer}><LockKeyhole size={25} color={COLORS.gold}/><Text style={[s.planTitle, { color: fg }]}>kavach<Text style={{ color: COLORS.gold }}>.</Text></Text><Text style={[s.desc, { color: muted }]}>Frontend demo</Text><Text style={[s.desc, { color: muted }]}>Your privacy. Your control.</Text></View>
      </ScrollView>
      <Modal visible={lockMenu} transparent animationType="fade" onRequestClose={() => setLockMenu(false)}>
        <View style={s.overlay}><View style={[s.modal, { backgroundColor: bg }]}><Text style={[s.planTitle, { color: fg }]}>Auto Lock</Text><Text style={[s.desc, { color: muted }]}>Demo preference only</Text>{AUTO_LOCK.map(value => <Pressable key={value} style={s.row} onPress={() => { setAutoLock(value); setLockMenu(false); }} accessibilityRole="radio" accessibilityState={{ checked: autoLock === value }}><Text style={[s.text, s.flex, { color: fg }]}>{value}</Text>{autoLock === value && <Check size={20} color={COLORS.gold}/>}</Pressable>)}<Pressable style={[s.dropdown, { borderColor: border }]} onPress={() => setLockMenu(false)}><Text style={[s.text, { color: fg }]}>Cancel</Text></Pressable></View></View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 }, top: { minHeight: 60, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1 },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  content: { padding: 18, paddingBottom: 35, gap: 13 }, flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 30, fontFamily: "PlayfairDisplay_400Regular" }, planTitle: { fontSize: 23, fontFamily: "PlayfairDisplay_400Regular" },
  text: { fontSize: 14, fontFamily: "DMSans_600SemiBold" }, desc: { fontSize: 12, lineHeight: 19, fontFamily: "DMSans_400Regular" },
  label: { color: COLORS.gold, fontSize: 10, letterSpacing: 1.4, fontFamily: "DMSans_700Bold", marginTop: 12 },
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 12 }, row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }, line: { height: 1 },
  usage: { gap: 5 }, track: { height: 6, borderRadius: 4, overflow: "hidden" }, fill: { height: 6, backgroundColor: COLORS.gold, borderRadius: 4 },
  primary: { minHeight: 45, backgroundColor: COLORS.button, borderRadius: 8, alignItems: "center", justifyContent: "center" }, primaryText: { color: COLORS.buttonText, fontFamily: "DMSans_600SemiBold", fontSize: 14 },
  dropdown: { minHeight: 46, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 8 },
  segment: { flexDirection: "row", borderWidth: 1, borderRadius: 9, padding: 3, gap: 3 }, segmentItem: { flex: 1, minHeight: 40, alignItems: "center", justifyContent: "center", borderRadius: 6 },
  footer: { alignItems: "center", gap: 5, paddingVertical: 24 }, overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 }, modal: { padding: 20, gap: 10, borderRadius: 14 },
});
