import { View, Text, StyleSheet } from 'react-native';
export default function PlaceholderScreen({ title }: { title: string }) {
  return <View style={styles.container}><Text style={styles.title}>{title}</Text><Text>Screen pending original Kavach Web design.</Text></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }, title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 } });
