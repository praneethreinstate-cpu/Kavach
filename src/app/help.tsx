import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ArrowLeft, ShieldCheck, Search, CircleHelp, Mail, Bug, MessageSquare, FileText, Info, ChevronRight, ChevronDown, X } from 'lucide-react-native';
import { COLORS } from '../constants/colors';

const faq = [
  { q: 'How do I add a password?', a: 'Open Password Vault from the sidebar and tap the add button. Enter the requested details.' },
  { q: 'How do I upload a document?', a: 'Open Documents Vault, tap the plus button at the top right, choose a PDF, JPG or PNG, and tap Upload Document.' },
  { q: 'How do I download a document?', a: 'Open Documents Vault, tap the three-dot menu next to a document and select Download. Follow the device prompts.' },
  { q: 'How do I delete a document?', a: 'Open the document’s three-dot menu, select Delete and confirm.' },
  { q: 'How do I update my profile?', a: 'Open Profile from the sidebar to view or update your profile details.' },
  { q: 'Are my documents encrypted?', a: 'Document encryption and persistent records are not yet implemented in this development version. Use only dummy data. Do not upload sensitive information.' },
];

const sections = [
  { id: 'faq', title: 'Frequently Asked Questions', description: 'Find answers to common questions', Icon: CircleHelp },
  { id: 'contact', title: 'Contact Support', description: 'Get assistance from our team', Icon: Mail },
  { id: 'report', title: 'Report an Issue', description: 'Report bugs or technical problems', Icon: Bug },
  { id: 'feedback', title: 'Send Feedback', description: 'Help us improve Kavach', Icon: MessageSquare },
  { id: 'privacy', title: 'Privacy Policy', description: 'Learn how your data is handled', Icon: ShieldCheck },
  { id: 'terms', title: 'Terms & Conditions', description: 'Read our terms of service', Icon: FileText },
  { id: 'about', title: 'About Kavach', description: 'Application information', Icon: Info },
] as const;
type Section = typeof sections[number];
const content: Record<Exclude<Section['id'], 'faq'>, string> = {
  contact: 'Support contact details have not been configured yet. Direct support requests are unavailable in this development version.',
  report: 'Issue reporting is not connected to a support service yet. For testing, record the steps to reproduce the issue, expected behavior and actual behavior. Do not include passwords, card numbers or private documents.',
  feedback: 'Feedback submission is not connected to a backend yet. This screen is reserved for future feedback functionality.',
  privacy: 'The official privacy policy has not been published. In this development version, document copies are stored in the app’s local storage without application-level encryption. Document records are held in memory. Use dummy data only.',
  terms: 'Official terms and conditions have not been published. Kavach is currently a development application and should not be used to store sensitive or production data.',
  about: 'Kavach is a personal vault application for managing passwords, cards and documents from one interface. This mobile application is currently under development.',
};

export default function HelpScreen() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Section | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const query = search.trim().toLowerCase();
  const visible = sections.filter(item => !query || `${item.title} ${item.description}`.toLowerCase().includes(query) || (item.id === 'faq' && faq.some(f => `${f.q} ${f.a}`.toLowerCase().includes(query))));
  const close = () => { setSelected(null); setExpanded(null); };
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable style={styles.iconButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back"><ArrowLeft size={24} color={COLORS.primary} /></Pressable>
        <Text style={styles.brand}>KAVACH</Text>
        <View style={styles.iconButton}><ShieldCheck size={24} color={COLORS.gold} /></View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Help & Support</Text>
        <Text style={styles.subtitle}>How can we help you today?</Text>
        <View style={styles.searchBox}>
          <Search size={20} color={COLORS.gold} />
          <TextInput style={styles.input} placeholder="Search for help..." placeholderTextColor={COLORS.muted} value={search} onChangeText={setSearch} accessibilityLabel="Search for help" />
          {!!search && <Pressable onPress={() => setSearch('')} accessibilityLabel="Clear search"><X size={19} color={COLORS.muted} /></Pressable>}
        </View>
        <Text style={styles.label}>SUPPORT</Text>
        {visible.map(item => <Pressable key={item.id} style={styles.card} onPress={() => { setExpanded(null); setSelected(item); }} accessibilityRole="button">
          <View style={styles.iconTile}><item.Icon size={21} color={COLORS.gold} /></View>
          <View style={styles.cardText}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.description}>{item.description}</Text></View>
          <ChevronRight size={18} color={COLORS.muted} />
        </Pressable>)}
        {!visible.length && <Text style={styles.empty}>No matching help topics found.</Text>}
      </ScrollView>
      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close help topic" />
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>{selected?.title}</Text><Pressable style={styles.iconButton} onPress={close} accessibilityLabel="Close"><X size={23} color={COLORS.primary} /></Pressable></View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {selected?.id === 'faq' ? faq.map((item, index) => <View key={item.q} style={styles.faq}>
                <Pressable style={styles.question} onPress={() => setExpanded(expanded === index ? null : index)} accessibilityRole="button" accessibilityState={{ expanded: expanded === index }}><Text style={styles.questionText}>{item.q}</Text>{expanded === index ? <ChevronDown size={18} color={COLORS.gold} /> : <ChevronRight size={18} color={COLORS.gold} />}</Pressable>
                {expanded === index && <Text style={styles.answer}>{item.a}</Text>}
              </View>) : selected ? <Text style={styles.answer}>{content[selected.id]}</Text> : null}
            </ScrollView>
            <Pressable style={styles.done} onPress={close} accessibilityRole="button"><Text style={styles.doneText}>Close</Text></Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, textAlign: 'center', fontFamily: 'PlayfairDisplay_600SemiBold', fontSize: 19, letterSpacing: 4, color: COLORS.gold },
  content: { padding: 20, paddingBottom: 36, width: '100%', maxWidth: 720, alignSelf: 'center' },
  title: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 28, color: COLORS.primary },
  subtitle: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.muted, marginTop: 7, marginBottom: 24 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 50, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, marginBottom: 24 },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, fontSize: 14, fontFamily: 'DMSans_400Regular', color: COLORS.primary },
  label: { fontFamily: 'DMSans_600SemiBold', fontSize: 11, letterSpacing: 1.4, color: COLORS.muted, marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: '#fff', marginBottom: 10 },
  iconTile: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#f1ede3', alignItems: 'center', justifyContent: 'center' },
  cardText: { flex: 1, minWidth: 0 },
  cardTitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: COLORS.primary },
  description: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: COLORS.muted, marginTop: 4, lineHeight: 18 },
  empty: { textAlign: 'center', color: COLORS.muted, paddingVertical: 30 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  modal: { width: '100%', maxWidth: 520, maxHeight: '85%', backgroundColor: COLORS.background, borderRadius: 18, padding: 18 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  modalTitle: { flex: 1, fontFamily: 'PlayfairDisplay_400Regular', fontSize: 22, color: COLORS.primary },
  faq: { borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 12 },
  question: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  questionText: { flex: 1, fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: COLORS.primary },
  answer: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.primary, lineHeight: 22, marginVertical: 8 },
  done: { backgroundColor: COLORS.button, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 18 },
  doneText: { fontFamily: 'DMSans_600SemiBold', color: COLORS.buttonText, fontSize: 14 },
});
