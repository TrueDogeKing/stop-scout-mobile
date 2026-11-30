import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { container } from '@/src/di/container';
import { useStore } from '@/src/store/useStore';

type Mode = 'login' | 'register';

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const login = useStore((state) => state.login);
  const loadFavorites = useStore((state) => state.loadFavorites);

  const submit = async () => {
    setError(null);
    setBusy(true);
    // bcrypt liczy synchronicznie; oddajemy klatkę, żeby spinner zdążył się pokazać
    await new Promise((resolve) => setTimeout(resolve, 16));
    try {
      const useCase = mode === 'login' ? container.loginUserUseCase : container.registerUserUseCase;
      const user = await useCase.execute(username, password);
      login(user.id, user.username);
      await loadFavorites(container.stopRepository);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nieznany błąd.');
    } finally {
      setBusy(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.brand}>Stop Scout</Text>
        <Text style={styles.subtitle}>
          {isLogin ? 'Zaloguj się, aby zobaczyć odjazdy' : 'Załóż konto (dane zostają na telefonie)'}
        </Text>

        <Text style={styles.label}>Login</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="np. jan"
          editable={!busy}
        />

        <Text style={styles.label}>Hasło</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="min. 4 znaki"
          editable={!busy}
          onSubmitEditing={submit}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [styles.button, (pressed || busy) && styles.buttonPressed]}
          onPress={submit}
          disabled={busy}>
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? 'Zaloguj' : 'Zarejestruj'}</Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setMode(isLogin ? 'register' : 'login');
            setError(null);
          }}
          disabled={busy}>
          <Text style={styles.switchText}>
            {isLogin ? 'Nie masz konta? Zarejestruj się' : 'Masz już konto? Zaloguj się'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F9FAFB' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  brand: { fontSize: 28, fontWeight: 'bold', color: '#2563EB', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 4, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 16,
    color: '#111827',
  },
  error: { color: '#DC2626', marginBottom: 12, fontSize: 14 },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonPressed: { opacity: 0.7 },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  switchText: { color: '#2563EB', textAlign: 'center', fontSize: 14 },
});
