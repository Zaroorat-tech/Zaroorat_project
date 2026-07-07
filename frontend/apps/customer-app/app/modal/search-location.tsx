import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Colors } from '../../src/core/theme/colors';

type Suggestion = { id: string; title: string; subtitle: string; icon: string };

const MOCK_SUGGESTIONS: Suggestion[] = [
  { id: '1', title: 'Connaught Place', subtitle: 'New Delhi, Delhi', icon: '🏛️' },
  { id: '2', title: 'Indira Gandhi Airport', subtitle: 'New Delhi', icon: '✈️' },
  { id: '3', title: 'India Gate', subtitle: 'Kartavya Path, New Delhi', icon: '🏛️' },
  { id: '4', title: 'Cyber City', subtitle: 'Gurugram, Haryana', icon: '🏢' },
  { id: '5', title: 'DLF Mall of India', subtitle: 'Sector 18, Noida', icon: '🛍️' },
];

export default function SearchLocationModal() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const filtered = query.length > 0
    ? MOCK_SUGGESTIONS.filter((s) =>
        s.title.toLowerCase().includes(query.toLowerCase())
      )
    : MOCK_SUGGESTIONS;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Where to?</Text>
      </View>

      {/* Search input */}
      <View style={styles.inputRow}>
        <View style={styles.pinDot} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search for a destination..."
          placeholderTextColor={Colors.text.tertiary}
          autoFocus
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Results */}
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultRow}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <View style={styles.resultIcon}>
              <Text style={{ fontSize: 18 }}>{item.icon}</Text>
            </View>
            <View style={styles.resultInfo}>
              <Text style={styles.resultTitle}>{item.title}</Text>
              <Text style={styles.resultSub}>{item.subtitle}</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    gap: 12,
  },
  closeBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeIcon: { fontSize: 18, color: Colors.text.secondary },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text.primary },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    backgroundColor: Colors.surface.light,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.brand.primary,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.brand.primary,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text.primary,
  },
  clearBtn: { padding: 4 },
  clearText: { fontSize: 14, color: Colors.text.secondary },
  list: { paddingHorizontal: 16 },
  sep: { height: 1, backgroundColor: Colors.border.light },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  resultIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surface.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: { flex: 1 },
  resultTitle: { fontSize: 15, fontWeight: '600', color: Colors.text.primary },
  resultSub: { fontSize: 12, color: Colors.text.secondary, marginTop: 3 },
});
