import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../state/AppContext';
import { colors, font, radius, shadow, spacing } from '../theme';

export default function LoginScreen() {
  const { login } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Please enter your email and password to continue.');
      return;
    }
    setBusy(true);
    await login();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Ionicons name="ellipse-outline" size={30} color={colors.primary} />
          </View>
          <Text style={styles.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</Text>
          <Text style={styles.subtitle}>
            {mode === 'login' ? 'Sign in to settle up with your crew' : 'Join Tally and split bills the easy way'}
          </Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="zain@email.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPw}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10}>
              <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
            </Pressable>
          </View>

          {mode === 'login' ? (
            <Pressable style={styles.forgot} onPress={() => Alert.alert('Reset password', 'We just sent a reset link to your email.')}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>
          ) : (
            <View style={{ height: spacing.md }} />
          )}

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={submit}
            disabled={busy}
          >
            <Text style={styles.primaryBtnText}>{busy ? 'Signing in…' : mode === 'login' ? 'Log in' : 'Create account'}</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialRow}>
            <Pressable style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]} onPress={login}>
              <Text style={[styles.socialG, { color: '#DB4437' }]}>G</Text>
              <Text style={styles.socialText}>Google</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.socialBtn, pressed && styles.pressed]} onPress={login}>
              <Ionicons name="logo-apple" size={18} color={colors.text} />
              <Text style={styles.socialText}>Apple</Text>
            </Pressable>
          </View>

          <Pressable style={styles.footer} onPress={() => setMode((m) => (m === 'login' ? 'signup' : 'login'))}>
            <Text style={styles.footerText}>
              {mode === 'login' ? 'New to Tally? ' : 'Already have an account? '}
              <Text style={styles.footerLink}>{mode === 'login' ? 'Create account' : 'Log in'}</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xxl, paddingBottom: spacing.xl, alignItems: 'stretch' },
  logo: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { fontSize: 30, fontWeight: font.black, color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: 6, marginBottom: spacing.xl },
  label: { fontSize: 13, fontWeight: font.bold, color: colors.text, marginBottom: 8, marginTop: spacing.md },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 54,
    ...shadow.card,
  },
  input: { flex: 1, fontSize: 16, color: colors.text },
  forgot: { alignSelf: 'flex-end', marginTop: spacing.md },
  forgotText: { color: colors.primary, fontWeight: font.bold, fontSize: 13 },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    ...shadow.floating,
  },
  primaryBtnText: { color: '#fff', fontSize: 17, fontWeight: font.bold },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xl },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 13 },
  socialRow: { flexDirection: 'row', gap: spacing.md },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    height: 54,
    ...shadow.card,
  },
  socialG: { fontSize: 18, fontWeight: font.black },
  socialText: { fontSize: 15, fontWeight: font.bold, color: colors.text },
  footer: { marginTop: spacing.xxl, alignItems: 'center' },
  footerText: { color: colors.textMuted, fontSize: 14 },
  footerLink: { color: colors.primary, fontWeight: font.bold },
});
