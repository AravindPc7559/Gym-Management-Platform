import { API_PREFIX } from '@gym/api-contracts';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

const apiUrl =
  process.env.EXPO_PUBLIC_API_URL ?? `http://localhost:3001${API_PREFIX}`;

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>V1 workspace</Text>
      <Text style={styles.title}>Gym Management Platform</Text>
      <Text style={styles.body}>
        Android app for members and trainers. UI is not shared with the web app.
      </Text>
      <Text style={styles.meta}>{apiUrl}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  kicker: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#71717a',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    textAlign: 'center',
    color: '#09090b',
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: '#52525b',
    marginBottom: 16,
  },
  meta: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#09090b',
  },
});
