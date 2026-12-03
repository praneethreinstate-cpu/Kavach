import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Modal, AppState, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ArrowLeft, Plus, CreditCard, ChevronDown, ChevronRight, Eye, EyeOff, Pencil, Trash2, ShieldCheck, Search, X, Landmark, ListFilter } from 'lucide-react-native';
import * as Crypto from 'expo-crypto';
import { COLORS } from '../constants/colors';
import { useVault, type CardEntry } from '../context/VaultContext';

const BANKS = ['State Bank of India (SBI)', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Union Bank of India', 'Indian Bank', 'Bank of India', 'IDBI Bank', 'IndusInd Bank', 'YES Bank', 'Federal Bank', 'Indian Overseas Bank', 'Central Bank of India', 'Bank of Maharashtra', 'UCO Bank', 'IDFC FIRST Bank', 'AU Small Finance Bank', 'South Indian Bank', 'Karur Vysya Bank', 'City Union Bank', 'RBL Bank', 'HSBC', 'Standard Chartered', 'DBS Bank', 'Other Bank'];
const bankColors: Record<string, string> = {
  'State Bank of India (SBI)': '#1685bb', 'HDFC Bank': '#174b91',
  'ICICI Bank': '#ae4928', 'Axis Bank': '#97144d',
  'Kotak Mahindra Bank': '#c82335', 'Punjab National Bank': '#a42440',
  'Bank of Baroda': '#d96520', 'Canara Bank': '#1777a4',
  'YES Bank': '#245899', 'Federal Bank': '#235995',
};
const bankColor = (name: string) => bankColors[name] ?? COLORS.gold;
type Page = 'list' | 'details' | 'add' | 'edit';
const grouped = (value: string) => value.match(/.{1,4}/g)?.join('-') ?? '';
const masked = (card: CardEntry) => 'xxxx-xxxx-xxxx-' + card.lastFour;

export default function Cards() {
  const { cards, setCards } = useVault();
  const [page, setPage] = useState<Page>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [bank, setBank] = useState('');
  const [other, setOther] = useState('');
  const [holder, setHolder] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [formReveal, setFormReveal] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') { setRevealed(false); setFormReveal(false); setCvv(''); }
    });
    return () => sub.remove();
  }, []);
  const [type, setType] = useState<CardEntry['cardType']>('Debit');
  const [bankOpen, setBankOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All Cards' | 'Debit Cards' | 'Credit Cards'>('All Cards');
  const [filterOpen, setFilterOpen] = useState(false);
  const filteredCards = cards.filter(c => filter === 'All Cards' || filter === `${c.cardType} Cards`);
  const current = cards.find(c => c.id === selectedId);

  // Demo card storage is temporarily available to every plan.
  function back() {
    setRevealed(false); setFormReveal(false); setCvv(''); setNumber(''); setBankOpen(false);
    if (page === 'edit') setPage('details');
    else if (page !== 'list') { setPage('list'); setSelectedId(null); }
    else router.back();
  }
  function openForm(card?: CardEntry) {
    const known = card && BANKS.includes(card.bankName) && card.bankName !== 'Other Bank';
    setBank(card ? known ? card.bankName : 'Other Bank' : '');
    setOther(card && !known ? card.bankName : '');
    setHolder(card?.cardHolder ?? ''); setNumber(card?.cardNumber ?? '');
    setExpiry(card?.expiry ?? ''); setType(card?.cardType ?? 'Debit');
    setRevealed(false); setFormReveal(!card); setCvv(''); setBankOpen(false); setPage(card ? 'edit' : 'add');
  }
  function save() {
    const bankName = (bank === 'Other Bank' ? other : bank).trim();
    if (!bankName || !holder.trim()) { Alert.alert('Missing details', 'Select a bank and enter the cardholder name.'); return; }
    // Validate the format, not whether the number is a real payment card.
    if (!/^\d{16}$/.test(number)) { Alert.alert('Invalid card number', 'Enter exactly 16 digits using synthetic test data only.'); return; }
    if (cvv && !/^\d{3}$/.test(cvv)) { Alert.alert('Invalid demo CVV', 'Enter three digits or leave this optional demo field empty.'); return; }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) { Alert.alert('Invalid expiry', 'Enter a valid month and year in MM/YY format.'); return; }
    if (page === 'edit' && !current) { back(); return; }
    const entry: CardEntry = { id: page === 'edit' && current ? current.id : Crypto.randomUUID(), bankName, cardHolder: holder.trim(), cardNumber: number, lastFour: number.slice(-4), expiry, cardType: type };
    setCards(old => page === 'edit' ? old.map(c => c.id === entry.id ? entry : c) : [...old, entry]);
    Keyboard.dismiss(); setFilter('All Cards');
    setNumber(''); setCvv(''); setFormReveal(false); setRevealed(false); setBankOpen(false);
    if (page === 'edit') setPage('details'); else { setSelectedId(null); setPage('list'); }
  }
  function remove(card: CardEntry) {
    Alert.alert('Delete card', `Remove the ${card.bankName} demo card?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { setCards(old => old.filter(c => c.id !== card.id)); setSelectedId(null); setRevealed(false); setNumber(''); setPage('list'); } }]);
  }


  return <SafeAreaView style={s.safe}>
    <StatusBar style="dark" />
    <View style={s.top}>
      <Pressable style={s.iconButton} onPress={back} accessibilityLabel="Go back" accessibilityRole="button"><ArrowLeft size={24} color={COLORS.primary}/></Pressable>
      <Text style={s.topTitle}>{page === 'list' ? 'Cards' : page === 'details' ? 'Card Details' : page === 'edit' ? 'Edit Card' : 'Add Card'}</Text>
      <ShieldCheck size={22} color={COLORS.gold}/>
    </View>
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView key={page} style={s.flex} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator>
      {page === 'list' ? <>
        <Text style={s.label}>YOUR PRIVATE VAULT</Text>
        <View style={s.row}><Text style={[s.heading, s.flex]}>Your cards</Text><Pressable style={s.add} onPress={() => openForm()} accessibilityLabel="Add card" accessibilityRole="button"><Plus size={24} color={COLORS.buttonText}/></Pressable></View>
        <Text style={s.muted}>Manage your debit and credit cards.</Text>
        <View style={[s.row,{marginTop:16}]}><Text style={[s.label,s.flex]}>SAVED CARDS</Text><Pressable style={[s.field,s.row]} onPress={()=>setFilterOpen(true)} accessibilityRole="button" accessibilityLabel="Filter cards"><ListFilter size={16} color={COLORS.gold}/><Text style={s.value}>{filter}</Text><ChevronDown size={15} color={COLORS.primary}/></Pressable></View>
        {filteredCards.map(card => <Pressable key={card.id} style={[s.card, {backgroundColor: card.cardType === 'Debit' ? COLORS.secondary : COLORS.primary}]} onPress={() => {setSelectedId(card.id); setRevealed(false); setPage('details');}} accessibilityRole="button" accessibilityLabel={`Open ${card.bankName} card ending in ${card.lastFour}`}>
          <View style={s.row}><View style={s.bankIcon}><Landmark size={21} color={bankColor(card.bankName)}/></View><Text style={[s.bankTitle,s.flex]}>{card.bankName}</Text><Text style={s.goldText}>{card.cardType.toUpperCase()} CARD</Text></View>
          <View style={s.chip}><CreditCard size={24} color={COLORS.primary}/></View>
          <Text style={s.cardNumber}>{masked(card)}</Text>
          <View style={s.row}><View style={s.flex}><Text style={s.goldText}>CARD HOLDER</Text><Text style={s.white}>{card.cardHolder.toUpperCase()}</Text></View><View><Text style={s.goldText}>VALID THRU</Text><Text style={s.white}>{card.expiry}</Text></View><ChevronRight size={20} color="#d8c394"/></View>
        </Pressable>)}
        {!filteredCards.length && <Text style={s.muted}>{cards.length ? 'No cards match this filter.' : 'No saved cards. Tap + to add a demo card.'}</Text>}
      </> : page === 'details' && current ? <>
        <View style={s.center}><View style={s.detailIcon}><Landmark size={32} color={bankColor(current.bankName)}/></View><Text style={s.heading}>{current.bankName}</Text><Text style={s.muted}>{current.cardType} Card</Text></View>
        <Text style={s.label}>BANK NAME</Text><View style={s.field}><Text style={s.value}>{current.bankName}</Text></View>
        <Text style={s.label}>CARDHOLDER NAME</Text><View style={s.field}><Text style={s.value}>{current.cardHolder}</Text></View>
        <Text style={s.label}>CARD NUMBER</Text><View style={[s.field,s.row]}><Text style={[s.value,s.flex]}>{revealed && current.cardNumber ? grouped(current.cardNumber) : masked(current)}</Text><Pressable style={s.iconButton} accessibilityRole="button" accessibilityLabel={revealed?'Hide card number':'Reveal card number'} onPress={() => current.cardNumber ? setRevealed(v=>!v) : Alert.alert('Number unavailable','Edit this demo card to enter a synthetic full number.')}>{revealed?<EyeOff size={20} color={COLORS.primary}/>:<Eye size={20} color={COLORS.primary}/>}</Pressable></View>
        <View style={s.row}><View style={s.flex}><Text style={s.label}>EXPIRY DATE</Text><View style={s.field}><Text style={s.value}>{current.expiry}</Text></View></View><View style={s.flex}><Text style={s.label}>CARD TYPE</Text><View style={s.field}><Text style={s.value}>{current.cardType}</Text></View></View></View>
        <View style={s.row}><Pressable style={[s.action,s.flex]} onPress={()=>openForm(current)} accessibilityRole="button"><Pencil size={17} color={COLORS.buttonText}/><Text style={s.white}>Edit</Text></Pressable><Pressable style={[s.delete,s.flex]} onPress={()=>remove(current)} accessibilityRole="button"><Trash2 size={17} color="#a35b4f"/><Text style={{color:'#a35b4f'}}>Delete</Text></Pressable></View>
      </> : page === 'add' || page === 'edit' ? <>
        <Text style={s.heading}>{page==='edit'?'Edit card details':'Add new card'}</Text>
        <Text style={s.label}>BANK NAME</Text><Pressable style={[s.field,s.row]} onPress={()=>{setSearch('');setBankOpen(true);}} accessibilityRole="button" accessibilityLabel="Select bank"><Text style={[s.flex,bank?s.value:s.muted]}>{bank||'Select your bank'}</Text><ChevronDown size={20} color={COLORS.primary}/></Pressable>
        {bank==='Other Bank' && <TextInput style={s.field} value={other} onChangeText={setOther} placeholder="Enter bank name" placeholderTextColor={COLORS.muted} accessibilityLabel="Other bank name"/>}
        <Text style={s.label}>CARDHOLDER NAME</Text><TextInput style={s.field} value={holder} onChangeText={setHolder} placeholder="Demo user" placeholderTextColor={COLORS.muted} accessibilityLabel="Cardholder name"/>
        <Text style={s.label}>CARD NUMBER</Text><View style={[s.field,s.row]}>{formReveal ? <TextInput style={[s.value,s.flex]} value={grouped(number)} onChangeText={v=>setNumber(v.replace(/\D/g,'').slice(0,16))} keyboardType="number-pad" placeholder="16 demo digits" placeholderTextColor={COLORS.muted} accessibilityLabel="Synthetic demo card number"/> : <Pressable style={s.flex} onPress={()=>setFormReveal(true)} accessibilityLabel="Reveal and edit card number"><Text style={s.value}>{number.length===16 ? 'xxxx-xxxx-xxxx-'+number.slice(-4) : grouped('x'.repeat(number.length)) || '16 demo digits'}</Text></Pressable>}<Pressable style={s.iconButton} accessibilityRole="button" accessibilityLabel={formReveal?'Hide input number':'Show input number'} onPress={()=>{Keyboard.dismiss();setFormReveal(v=>!v);}}>{formReveal?<EyeOff size={20} color={COLORS.primary}/>:<Eye size={20} color={COLORS.primary}/>}</Pressable></View><Text style={s.muted}>Use synthetic test numbers only.</Text>
        <Text style={s.label}>EXPIRY DATE</Text><TextInput style={s.field} value={expiry} onChangeText={v=>{const d=v.replace(/\D/g,'').slice(0,4);if(d.length>=2 && !/^(0[1-9]|1[0-2])$/.test(d.slice(0,2))) return; setExpiry(d.length>2?d.slice(0,2)+'/'+d.slice(2):d);}} keyboardType="number-pad" placeholder="MM/YY" placeholderTextColor={COLORS.muted} accessibilityLabel="Expiry date"/>
        <Text style={s.label}>CVV (DEMO ONLY)</Text><TextInput style={s.field} value={cvv} onChangeText={v=>setCvv(v.replace(/\D/g,'').slice(0,3))} keyboardType="number-pad" secureTextEntry placeholder="•••" placeholderTextColor={COLORS.muted} accessibilityLabel="Optional synthetic CVV"/><Text style={s.muted}>Optional test field. CVV is never saved.</Text>
        <Text style={s.label}>CARD TYPE</Text><View style={s.row}>{(['Debit','Credit'] as const).map(t=><Pressable key={t} style={[s.flex,s.field,t===type&&{backgroundColor:COLORS.secondary}]} onPress={()=>setType(t)} accessibilityRole="radio" accessibilityState={{checked:t===type}}><Text style={t===type?s.white:s.value}>{t}</Text></Pressable>)}</View>
        <Pressable style={s.action} onPress={save} accessibilityRole="button"><Text style={s.white}>{page==='edit'?'Save Changes':'Save Card'}</Text></Pressable>
      </> : <Text style={s.muted}>Card no longer available. Go back to the list.</Text>}
      <View style={[s.row,{marginTop:24}]}><ShieldCheck size={17} color={COLORS.gold}/><Text style={[s.muted,s.flex]}>Demo only. Do not enter real card information.</Text></View>
    </ScrollView>
    </KeyboardAvoidingView>
    <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={()=>setFilterOpen(false)}>
      <View style={s.overlay}><View style={s.modal}>
        <View style={s.row}><Text style={[s.heading,s.flex]}>Filter cards</Text><Pressable style={s.iconButton} onPress={()=>setFilterOpen(false)} accessibilityLabel="Close filter"><X size={22} color={COLORS.primary}/></Pressable></View>
        {(['All Cards','Debit Cards','Credit Cards'] as const).map(f=><Pressable key={f} style={s.bankOption} accessibilityRole="radio" accessibilityState={{checked:filter===f}} onPress={()=>{setFilter(f);setFilterOpen(false);}}><Text style={s.value}>{f}{filter===f?'  ✓':''}</Text></Pressable>)}
      </View></View>
    </Modal>
    <Modal visible={bankOpen} transparent animationType="fade" onRequestClose={()=>setBankOpen(false)}>
      <View style={s.overlay}><View style={s.modal}>
        <View style={s.row}><Text style={[s.heading,s.flex]}>Select bank</Text><Pressable style={s.iconButton} onPress={()=>setBankOpen(false)} accessibilityLabel="Close bank selection"><X size={22} color={COLORS.primary}/></Pressable></View>
        <View style={[s.field,s.row]}><Search size={18} color={COLORS.muted}/><TextInput style={[s.value,s.flex]} value={search} onChangeText={setSearch} placeholder="Search banks..." placeholderTextColor={COLORS.muted} accessibilityLabel="Search banks"/></View>
        <ScrollView style={{flexShrink:1}} keyboardShouldPersistTaps="handled" nestedScrollEnabled>{BANKS.filter(b=>b.toLowerCase().includes(search.trim().toLowerCase())||b==='Other Bank').map(b=><Pressable key={b} style={s.bankOption} onPress={()=>{setBank(b);setBankOpen(false);setSearch('');}} accessibilityRole="button"><View style={s.row}><Landmark size={19} color={bankColor(b)}/><Text style={[s.value,s.flex]}>{b}</Text></View></Pressable>)}</ScrollView>
      </View></View>
    </Modal>
  </SafeAreaView>;
}

const s=StyleSheet.create({
  bankIcon:{width:36,height:36,borderRadius:8,backgroundColor:'#f1ede3',alignItems:'center',justifyContent:'center'},
  safe:{flex:1,backgroundColor:COLORS.background},top:{minHeight:60,paddingHorizontal:18,flexDirection:'row',alignItems:'center',gap:10,borderBottomWidth:1,borderBottomColor:COLORS.border},topTitle:{flex:1,fontFamily:'DMSans_600SemiBold',fontSize:16,color:COLORS.primary},content:{flexGrow:1,padding:18,paddingBottom:30,gap:12},row:{flexDirection:'row',alignItems:'center',gap:10},flex:{flex:1,minWidth:0},heading:{fontFamily:'PlayfairDisplay_400Regular',fontSize:28,color:COLORS.primary},label:{fontFamily:'DMSans_700Bold',fontSize:10,letterSpacing:1.1,color:COLORS.gold},muted:{fontFamily:'DMSans_400Regular',fontSize:12,lineHeight:19,color:COLORS.muted},add:{width:44,height:44,borderRadius:9,backgroundColor:COLORS.button,alignItems:'center',justifyContent:'center'},iconButton:{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'},card:{borderRadius:14,padding:18,gap:20},bankTitle:{fontFamily:'PlayfairDisplay_600SemiBold',fontSize:20,color:COLORS.background},goldText:{fontFamily:'DMSans_600SemiBold',fontSize:10,color:'#d8c394'},white:{fontFamily:'DMSans_600SemiBold',fontSize:14,color:COLORS.buttonText},chip:{width:42,height:32,borderRadius:6,backgroundColor:'#c6a76c',alignItems:'center',justifyContent:'center'},cardNumber:{fontFamily:'DMSans_600SemiBold',fontSize:17,letterSpacing:0.3,color:COLORS.background},center:{alignItems:'center',gap:8,paddingVertical:16},detailIcon:{width:64,height:64,borderRadius:16,backgroundColor:'#f1ede3',alignItems:'center',justifyContent:'center'},field:{borderWidth:1,borderColor:COLORS.border,borderRadius:9,minHeight:48,paddingHorizontal:12,paddingVertical:10,fontFamily:'DMSans_400Regular',fontSize:14,color:COLORS.primary,justifyContent:'center'},value:{fontFamily:'DMSans_500Medium',fontSize:14,color:COLORS.primary},action:{backgroundColor:COLORS.button,borderRadius:9,minHeight:46,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,marginTop:8},delete:{borderWidth:1,borderColor:'#a35b4f',borderRadius:9,minHeight:46,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,marginTop:8},overlay:{flex:1,backgroundColor:'rgba(0,0,0,0.35)',justifyContent:'center',padding:20},modal:{maxHeight:'85%',width:'100%',maxWidth:480,alignSelf:'center',backgroundColor:COLORS.background,borderRadius:14,padding:16,gap:12},bankOption:{paddingVertical:14,paddingHorizontal:8,borderBottomWidth:1,borderBottomColor:COLORS.border}
});
