import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Modal, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Plus, Search, FileText, EllipsisVertical, Info, Share2, FileOutput, Download, Trash2, X, FolderOpen, Upload } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { COLORS } from '../constants/colors';
import { useVault, type VaultDocument } from '../context/VaultContext';

const size = (n: number) => n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`;
const date = (n: number) => new Date(n).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const safe = (s: string) => s.replace(/[^a-zA-Z0-9._-]/g, '_');
const details = (d: VaultDocument) => [['Document Name', d.name], ['File Type', d.mimeType], ['File Size', size(d.size)], ['Added On', date(d.addedAt)]];

export default function FilesScreen() {
  const { documents, addDocument, removeDocument } = useVault();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<VaultDocument | null>(null);
  const [modal, setModal] = useState<'add' | 'menu' | 'details' | null>(null);
  const [name, setName] = useState('');
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const openAdd = () => { setName(''); setFile(null); setModal('add'); };
  useEffect(() => { if (add === '1') { setName(''); setFile(null); setModal('add'); router.setParams({ add: '' }); } }, [add]);
  const close = () => { if (!saving) setModal(null); };
  const visible = documents.filter(d => d.name.toLowerCase().includes(search.trim().toLowerCase()));
  const pick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/jpeg', 'image/png'], multiple: false, copyToCacheDirectory: true });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0]; setFile(asset); if (!name.trim()) setName(asset.name.replace(/\.[^.]+$/, ''));
    } catch { Alert.alert('Error', 'Unable to select document.'); }
  };
  const save = async () => {
    if (saving) return;
    if (!name.trim() || !file) { Alert.alert('Required', 'Enter a document name and choose a file.'); return; }
    if (!FS.documentDirectory) { Alert.alert('Error', 'Document storage is unavailable.'); return; }
    setSaving(true); let destination: string | null = null;
    try {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const folder = FS.documentDirectory + 'kavach-documents/';
      await FS.makeDirectoryAsync(folder, { intermediates: true });
      destination = folder + id + '-' + safe(file.name);
      await FS.copyAsync({ from: file.uri, to: destination });
      const stat = await FS.getInfoAsync(destination);
      const mimeType = file.mimeType ?? (/\.pdf$/i.test(file.name) ? 'application/pdf' : /\.png$/i.test(file.name) ? 'image/png' : /\.jpe?g$/i.test(file.name) ? 'image/jpeg' : 'application/octet-stream');
      addDocument({ id, name: name.trim(), size: file.size ?? (stat.exists ? stat.size : 0), mimeType, uri: destination, addedAt: Date.now() });
      setModal(null); setFile(null); setName(''); setSearch('');
      Alert.alert('Success', 'Document uploaded successfully.');
    } catch { if (destination) await FS.deleteAsync(destination, { idempotent: true }).catch(() => {}); Alert.alert('Error', 'Unable to upload document.'); }
    finally { setSaving(false); }
  };
  const share = async (uri: string, mimeType: string) => {
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
    await Sharing.shareAsync(uri, { mimeType, dialogTitle: 'Share Document' });
  };
  const confirm = (title: string, message: string, action: () => Promise<void>, destructive = false) => {
    setModal(null);
    Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: title.split(' ')[0], style: destructive ? 'destructive' : 'default', onPress: async () => { try { await action(); } catch { Alert.alert('Error', `Unable to complete ${title.toLowerCase()}.`); } } }]);
  };
  const shareDocument = () => { if (!selected) return; const d = selected; confirm('Share Document', 'Share a copy outside Kavach?', () => share(d.uri, d.mimeType)); };
  const exportDetails = () => { if (!selected) return; const d = selected; confirm('Export Details', 'Export document information as a text file?', async () => {
    if (!FS.cacheDirectory) throw new Error('Storage unavailable');
    const path = FS.cacheDirectory + safe(d.name) + '-' + Date.now() + '-details.txt';
    try { await FS.writeAsStringAsync(path, 'KAVACH - DOCUMENT DETAILS\n\n' + details(d).map(([k,v]) => `${k}: ${v}`).join('\n')); await share(path, 'text/plain'); }
    finally { await FS.deleteAsync(path, { idempotent: true }).catch(() => {}); }
  }); };
  const download = () => { if (!selected) return; const d = selected; confirm('Download Document', 'Save a copy outside Kavach?', async () => {
    if (Platform.OS !== 'android') { await share(d.uri, d.mimeType); return; }
    const permission = await FS.StorageAccessFramework.requestDirectoryPermissionsAsync(); if (!permission.granted) return;
    const ext = d.mimeType === 'application/pdf' ? '.pdf' : d.mimeType === 'image/png' ? '.png' : d.mimeType === 'image/jpeg' ? '.jpg' : '';
    const base = safe(d.name); const filename = base.toLowerCase().endsWith(ext) ? base : base + ext;
    const data = await FS.readAsStringAsync(d.uri, { encoding: FS.EncodingType.Base64 });
    const dest = await FS.StorageAccessFramework.createFileAsync(permission.directoryUri, filename, d.mimeType);
    await FS.StorageAccessFramework.writeAsStringAsync(dest, data, { encoding: FS.EncodingType.Base64 });
    Alert.alert('Success', 'Document downloaded successfully.');
  }); };
  const remove = () => { if (!selected) return; const d = selected; confirm('Delete Document', `Delete "${d.name}"?`, async () => {
    if (FS.documentDirectory && d.uri.startsWith(FS.documentDirectory + 'kavach-documents/')) await FS.deleteAsync(d.uri, { idempotent: true });
    removeDocument(d.id); setSelected(null);
  }, true); };
  const menu = [{ label: 'View Details', Icon: Info, action: () => setModal('details') }, { label: 'Share', Icon: Share2, action: shareDocument }, { label: 'Export Details', Icon: FileOutput, action: exportDetails }, { label: 'Download', Icon: Download, action: download }, { label: 'Delete', Icon: Trash2, action: remove }];
  return <SafeAreaView style={s.container}>
    <StatusBar style="dark" />
    <View style={s.header}>
      <Pressable style={s.iconButton} onPress={() => router.back()} accessibilityLabel="Go back"><ArrowLeft size={24} color={COLORS.primary}/></Pressable>
      <Text style={s.brand}>KAVACH</Text>
      <Pressable style={s.addButton} onPress={openAdd} accessibilityLabel="Add document"><Plus size={24} color={COLORS.buttonText}/></Pressable>
    </View>
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
      <Text style={s.title}>Documents Vault</Text><Text style={s.subtitle}>Manage your important documents.</Text>
      <View style={s.searchBox}><Search size={20} color={COLORS.gold}/><TextInput style={s.searchInput} value={search} onChangeText={setSearch} placeholder="Search documents..." placeholderTextColor={COLORS.muted}/>{!!search && <Pressable onPress={() => setSearch('')} accessibilityLabel="Clear search"><X size={18} color={COLORS.muted}/></Pressable>}</View>
      <View style={s.section}><Text style={s.muted}>YOUR DOCUMENTS</Text><Text style={s.muted}>{visible.length} {visible.length === 1 ? 'document' : 'documents'}</Text></View>
      {visible.length === 0 ? <View style={s.empty}><FolderOpen size={52} color={COLORS.gold}/><Text style={s.emptyTitle}>{documents.length ? 'No documents found' : 'No documents yet'}</Text><Text style={s.muted}>{documents.length ? 'Try another search.' : 'Tap + to add your important documents.'}</Text></View> : visible.map(d => <View key={d.id} style={s.card}><View style={s.fileIcon}><FileText size={26} color={COLORS.gold}/></View><View style={s.info}><Text style={s.name} numberOfLines={2}>{d.name}</Text><Text style={s.muted}>{d.mimeType.split('/').pop()?.toUpperCase()}</Text><Text style={s.muted}>{size(d.size)} · {date(d.addedAt)}</Text></View><Pressable style={s.iconButton} onPress={() => { setSelected(d); setModal('menu'); }} accessibilityLabel={`Options for ${d.name}`}><EllipsisVertical size={23} color={COLORS.primary}/></Pressable></View>)}
    </ScrollView>
    <Modal visible={modal !== null} transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close}/>
        <View style={[s.modalCard, modal === 'menu' && { maxWidth: 330 }]}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={s.modalHeader}><Text style={s.modalTitle}>{modal === 'add' ? 'Add Document' : modal === 'details' ? 'Document Details' : selected?.name}</Text><Pressable onPress={close} disabled={saving} accessibilityLabel="Close"><X size={23} color={COLORS.primary}/></Pressable></View>
          {modal === 'menu' && menu.map(({ label, Icon, action }) => <Pressable key={label} onPress={action} style={[s.menuItem, label === 'Delete' && s.deleteItem]}><Icon size={21} color={label === 'Delete' ? '#b4534b' : COLORS.gold}/><Text style={[s.menuText, label === 'Delete' && { color: '#b4534b' }]}>{label}</Text></Pressable>)}
          {modal === 'details' && selected && <>{details(selected).map(([k,v]) => <View key={k} style={s.detail}><Text style={s.muted}>{k}</Text><Text style={s.name}>{v}</Text></View>)}<Pressable style={s.button} onPress={close}><Text style={s.buttonText}>Close</Text></Pressable></>}
          {modal === 'add' && <><Text style={s.label}>Document Name</Text><TextInput style={s.input} value={name} onChangeText={setName} placeholder="Enter document name" placeholderTextColor={COLORS.muted} editable={!saving} maxLength={100}/><Text style={s.label}>Select Document</Text><Pressable style={s.upload} onPress={pick} disabled={saving}>{file ? <FileText size={30} color={COLORS.gold}/> : <Upload size={30} color={COLORS.gold}/>}<Text style={s.name}>{file?.name ?? 'Choose a file'}</Text><Text style={s.muted}>{file ? 'Tap to change file' : 'PDF, JPG or PNG'}</Text></Pressable><Pressable style={[s.button, saving && { opacity: 0.6 }]} disabled={saving} onPress={save}><Text style={s.buttonText}>{saving ? 'Uploading...' : 'Upload Document'}</Text></Pressable></>}
        </ScrollView></View>
      </KeyboardAvoidingView>
    </Modal>
  </SafeAreaView>;
}
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.background },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, textAlign: 'center', fontFamily: 'PlayfairDisplay_600SemiBold', color: COLORS.gold, fontSize: 19, letterSpacing: 4 },
  addButton: { width: 44, height: 44, borderRadius: 9, backgroundColor: COLORS.button, alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 800, alignSelf: 'center', padding: 20, paddingBottom: 40 },
  title: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 28, lineHeight: 36, color: COLORS.primary },
  subtitle: { fontFamily: 'DMSans_400Regular', color: COLORS.muted, fontSize: 13, marginTop: 7, marginBottom: 24, lineHeight: 20 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 50, gap: 10 },
  searchInput: { flex: 1, minWidth: 0, color: COLORS.text, fontSize: 14, paddingVertical: 12 },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 14, gap: 8 },
  muted: { color: COLORS.muted, fontSize: 12, lineHeight: 19 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 14, marginBottom: 12, gap: 12 },
  fileIcon: { width: 48, height: 48, borderRadius: 11, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, minWidth: 0, gap: 4 }, name: { color: COLORS.primary, fontSize: 15, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20, gap: 12 }, emptyTitle: { color: COLORS.primary, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  overlay: { flex: 1, backgroundColor: 'rgba(24,48,37,0.38)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 450, maxHeight: '90%', backgroundColor: COLORS.background, borderRadius: 18, padding: 22 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }, modalTitle: { flex: 1, color: COLORS.primary, fontSize: 22, fontWeight: '700' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, paddingHorizontal: 8 }, menuText: { flex: 1, color: COLORS.primary, fontSize: 15 }, deleteItem: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 5 },
  detail: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 6 },
  label: { color: COLORS.primary, fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 10 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 13, color: COLORS.text, fontSize: 14 },
  upload: { borderWidth: 1, borderStyle: 'dashed', borderColor: COLORS.gold, borderRadius: 12, padding: 24, alignItems: 'center', gap: 10, backgroundColor: '#fff' },
  button: { backgroundColor: COLORS.button, borderRadius: 11, minHeight: 48, alignItems: 'center', justifyContent: 'center', padding: 12, marginTop: 16 }, buttonText: { color: COLORS.buttonText, fontSize: 14, fontWeight: '600' },
});
