import { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { ArrowLeft, Plus, Search, Landmark, EllipsisVertical, Eye, EyeOff, Copy, Pencil, Trash2, X } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import { COLORS } from "../constants/colors";
import { useVault, type BankAccount, type BankAccountType } from "../context/VaultContext";

const types: BankAccountType[] = ["Savings", "Current", "Salary", "Others"];
const filters = ["All", ...types] as const;
type Form = Omit<BankAccount, "id"> & { confirm: string };
const empty: Form = { bankName: "", holderName: "", accountNumber: "", confirm: "", ifsc: "", branch: "", accountType: "Savings" };
const mask = (n: string) => "X".repeat(Math.max(0, n.length - 4)) + n.slice(-4);

export default function BankAccountsScreen() {
  const { bankAccounts, addBankAccount, updateBankAccount, removeBankAccount } = useVault();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<typeof filters[number]>("All");
  const [modal, setModal] = useState<"menu" | "details" | "form" | null>(null);
  const [selected, setSelected] = useState<BankAccount | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Form>(empty);
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState("");
  const visible = bankAccounts.filter(a => (filter === "All" || a.accountType === filter) && `${a.bankName} ${a.holderName} ${a.ifsc}`.toLowerCase().includes(search.trim().toLowerCase()));
  const close = () => { setModal(null); setSelected(null); setShow(false); setCopied(""); setForm(empty); setEditing(false); };
  const openAdd = () => { close(); setModal("form"); };
  const openEdit = (a: BankAccount) => { setForm({ ...a, confirm: a.accountNumber }); setEditing(true); setShow(false); setModal("form"); };
  const change = (key: keyof Form, value: string) => setForm(p => ({ ...p, [key]: value }));
  const save = () => {
    const { bankName, holderName, accountNumber, confirm, ifsc, branch, accountType } = form;
    if (!bankName.trim() || !holderName.trim()) return Alert.alert("Required fields", "Enter bank and account holder names.");
    if (!/^\d{5,34}$/.test(accountNumber)) return Alert.alert("Invalid account number", "Enter 5–34 digits. Check your bank's required length.");
    if (accountNumber !== confirm) return Alert.alert("Account numbers do not match");
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase())) return Alert.alert("Invalid IFSC", "Enter a valid 11-character IFSC code.");
    const data = { bankName: bankName.trim(), holderName: holderName.trim(), accountNumber, ifsc: ifsc.trim().toUpperCase(), branch: branch.trim(), accountType };
    if (editing && selected) updateBankAccount(selected.id, data);
    else addBankAccount({ ...data, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
    close(); setFilter("All"); setSearch("");
  };
  const copy = async (value: string, label: string) => { try { await Clipboard.setStringAsync(value); setCopied(`${label} copied`); } catch { Alert.alert("Copy failed", "Please try again."); } };
  const remove = (a: BankAccount) => { close(); Alert.alert("Delete account?", `Remove ${a.bankName} from your vault?`, [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: () => removeBankAccount(a.id) }]); };
  const field = (label: string, key: keyof Form, numeric = false, secure = false) => <View style={s.field}><Text style={s.label}>{label}</Text><TextInput style={s.input} value={form[key]} onChangeText={v => change(key, numeric ? v.replace(/\D/g, "") : key === "ifsc" ? v.toUpperCase() : v)} placeholder={label} placeholderTextColor={COLORS.muted} keyboardType={numeric ? "number-pad" : "default"} secureTextEntry={secure} autoCapitalize={key === "ifsc" ? "characters" : "words"} autoCorrect={false} maxLength={numeric ? 34 : key === "ifsc" ? 11 : 120} /></View>;
  const detail = (label: string, value: string) => <View style={s.detail}><Text style={s.label}>{label}</Text><Text style={s.value}>{value || "Not provided"}</Text></View>;
  return <SafeAreaView style={s.safe}><StatusBar style="dark" />
    <View style={s.header}><Pressable style={s.icon} onPress={() => router.back()} accessibilityLabel="Go back"><ArrowLeft color={COLORS.primary} size={24}/></Pressable><Text style={s.brand}>KAVACH</Text><Pressable style={s.plus} onPress={openAdd} accessibilityLabel="Add bank account"><Plus color={COLORS.buttonText} size={24}/></Pressable></View>
    <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Bank Accounts</Text><Text style={s.sub}>Manage your bank account details in one place.</Text>
      <View style={s.search}><Search color={COLORS.gold} size={20}/><TextInput style={s.searchInput} value={search} onChangeText={setSearch} placeholder="Search bank accounts..." placeholderTextColor={COLORS.muted}/></View>
      <View style={s.filters}>{filters.map(t => <Pressable key={t} style={[s.chip, filter === t && s.active]} onPress={() => setFilter(t)}><Text style={[s.chipText, filter === t && s.activeText]}>{t}</Text></Pressable>)}</View>
      <Text style={s.label}>YOUR BANK ACCOUNTS · {visible.length}</Text>
      {visible.length === 0 && <View style={s.card}><Text style={s.sub}>No bank accounts found.</Text></View>}
      {visible.map(a => <View key={a.id} style={s.card}><View style={s.row}><View style={s.bankIcon}><Landmark color={COLORS.gold} size={24}/></View><View style={s.flex}><Text style={s.name}>{a.bankName}</Text><Text style={s.sub}>{a.accountType} Account</Text></View><Pressable style={s.icon} accessibilityLabel={`Options for ${a.bankName}`} onPress={() => { setSelected(a); setModal("menu"); }}><EllipsisVertical color={COLORS.primary} size={22}/></Pressable></View><Text style={s.value}>{mask(a.accountNumber)}</Text></View>)}
    </ScrollView>
    <Modal visible={modal !== null} transparent animationType="fade" onRequestClose={close}><KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === "ios" ? "padding" : undefined}><View style={s.sheet}><View style={s.row}><Text style={[s.heading,s.flex]}>{modal === "form" ? editing ? "Edit Bank Account" : "Add Bank Account" : modal === "details" ? "Account Details" : "Account Options"}</Text><Pressable style={s.icon} onPress={close} accessibilityLabel="Close"><X color={COLORS.primary} size={22}/></Pressable></View><ScrollView keyboardShouldPersistTaps="handled" style={s.modalScroll}>
      {modal === "menu" && selected && <><Pressable style={s.action} onPress={() => { setShow(false); setCopied(""); setModal("details"); }}><Eye color={COLORS.primary} size={20}/><Text style={s.value}>View Account Details</Text></Pressable><Pressable style={s.action} onPress={() => openEdit(selected)}><Pencil color={COLORS.primary} size={20}/><Text style={s.value}>Edit Account</Text></Pressable><Pressable style={s.action} onPress={() => remove(selected)}><Trash2 color="#b91c1c" size={20}/><Text style={[s.value,{color:"#b91c1c"}]}>Delete Account</Text></Pressable></>}
      {modal === "details" && selected && <><View style={s.hero}><Landmark color={COLORS.gold} size={28}/><Text style={s.heroTitle}>{selected.bankName}</Text><Text style={s.heroSub}>{selected.accountType} Account</Text></View>{detail("ACCOUNT HOLDER NAME",selected.holderName)}<View style={s.detail}><Text style={s.label}>ACCOUNT NUMBER</Text><View style={s.row}><Text style={[s.value,s.flex]}>{show ? selected.accountNumber : mask(selected.accountNumber)}</Text><Pressable style={s.icon} onPress={() => setShow(v => !v)} accessibilityLabel={show ? "Hide account number" : "Show account number"}>{show ? <EyeOff color={COLORS.muted} size={20}/> : <Eye color={COLORS.muted} size={20}/>}</Pressable><Pressable style={s.icon} onPress={() => void copy(selected.accountNumber,"Account number")} accessibilityLabel="Copy account number"><Copy color={COLORS.gold} size={20}/></Pressable></View></View><View style={s.detail}><Text style={s.label}>IFSC CODE</Text><View style={s.row}><Text style={[s.value,s.flex]}>{selected.ifsc}</Text><Pressable style={s.icon} onPress={() => void copy(selected.ifsc,"IFSC code")} accessibilityLabel="Copy IFSC code"><Copy color={COLORS.gold} size={20}/></Pressable></View></View>{detail("BRANCH NAME",selected.branch)}{detail("ACCOUNT TYPE",selected.accountType)}{!!copied && <Text accessibilityLiveRegion="polite" style={s.sub}>{copied}</Text>}</>}
      {modal === "form" && <>{field("Bank Name","bankName")}{field("Account Holder Name","holderName")}{field("Account Number","accountNumber",true,true)}{field("Confirm Account Number","confirm",true,true)}{field("IFSC Code","ifsc")}{field("Branch Name (Optional)","branch")}<Text style={s.label}>Account Type</Text><View style={s.filters}>{types.map(t => <Pressable key={t} style={[s.chip,form.accountType === t && s.active]} onPress={() => setForm(p => ({...p,accountType:t}))}><Text style={[s.chipText,form.accountType === t && s.activeText]}>{t}</Text></Pressable>)}</View><Pressable style={s.submit} onPress={save}><Text style={s.activeText}>{editing ? "Update Bank Account" : "Add Bank Account"}</Text></Pressable></>}
    </ScrollView></View></KeyboardAvoidingView></Modal>
  </SafeAreaView>;
}
const s = StyleSheet.create({
 safe:{flex:1,backgroundColor:COLORS.background},header:{flexDirection:"row",alignItems:"center",paddingHorizontal:18,paddingVertical:10,borderBottomWidth:1,borderBottomColor:COLORS.border},icon:{width:44,height:44,alignItems:"center",justifyContent:"center"},plus:{width:44,height:44,borderRadius:9,backgroundColor:COLORS.button,alignItems:"center",justifyContent:"center"},brand:{flex:1,textAlign:"center",fontFamily:"PlayfairDisplay_400Regular",fontSize:19,letterSpacing:4,color:COLORS.gold},content:{padding:20,gap:14,paddingBottom:40},title:{fontFamily:"PlayfairDisplay_400Regular",fontSize:28,color:COLORS.primary},sub:{fontFamily:"DMSans_400Regular",fontSize:13,color:COLORS.muted},search:{flexDirection:"row",alignItems:"center",gap:10,borderWidth:1,borderColor:COLORS.border,borderRadius:10,backgroundColor:"#fff",paddingHorizontal:12},searchInput:{flex:1,minHeight:46,color:COLORS.text,fontFamily:"DMSans_400Regular"},filters:{flexDirection:"row",flexWrap:"wrap",gap:8,marginVertical:6},chip:{paddingHorizontal:13,paddingVertical:9,borderWidth:1,borderColor:COLORS.border,borderRadius:20,backgroundColor:"#fff"},active:{backgroundColor:COLORS.button,borderColor:COLORS.button},chipText:{color:COLORS.primary,fontFamily:"DMSans_400Regular",fontSize:13},activeText:{color:COLORS.buttonText,fontFamily:"DMSans_600SemiBold"},label:{color:COLORS.muted,fontFamily:"DMSans_600SemiBold",fontSize:12},card:{backgroundColor:"#fff",borderWidth:1,borderColor:COLORS.border,borderRadius:14,padding:14,gap:12},row:{flexDirection:"row",alignItems:"center",gap:8},flex:{flex:1,minWidth:0},bankIcon:{width:46,height:46,borderRadius:10,backgroundColor:COLORS.background,alignItems:"center",justifyContent:"center"},name:{fontFamily:"DMSans_600SemiBold",fontSize:16,color:COLORS.primary},value:{fontFamily:"DMSans_400Regular",fontSize:15,color:COLORS.primary},overlay:{flex:1,backgroundColor:"rgba(0,0,0,0.45)",justifyContent:"center",padding:16},sheet:{width:"100%",maxWidth:520,maxHeight:"88%",alignSelf:"center",backgroundColor:COLORS.background,borderRadius:18,padding:18},modalScroll:{flexGrow:0},heading:{fontFamily:"PlayfairDisplay_400Regular",fontSize:23,color:COLORS.primary},field:{gap:6,marginBottom:13},input:{borderWidth:1,borderColor:COLORS.border,borderRadius:9,padding:12,backgroundColor:"#fff",color:COLORS.text,fontFamily:"DMSans_400Regular"},action:{flexDirection:"row",alignItems:"center",gap:12,paddingVertical:16,borderBottomWidth:1,borderBottomColor:COLORS.border},detail:{paddingVertical:12,borderBottomWidth:1,borderBottomColor:COLORS.border,gap:6},hero:{backgroundColor:COLORS.button,borderRadius:12,padding:16,gap:7},heroTitle:{fontFamily:"PlayfairDisplay_400Regular",fontSize:22,color:COLORS.buttonText},heroSub:{color:COLORS.buttonText,fontFamily:"DMSans_400Regular"},submit:{backgroundColor:COLORS.button,borderRadius:10,padding:15,alignItems:"center",marginTop:12,marginBottom:8}
});
