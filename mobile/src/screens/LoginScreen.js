import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ActivityIndicator, SafeAreaView, StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleLogin = async () => {
    if (!email || !password) { setError('Email and password required'); return; }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090909" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        {/* Logo */}
        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>🏛️</Text>
        </View>
        <Text style={styles.title}>
          IRON <Text style={styles.highlight}>TEMPLE</Text>
        </Text>
        <Text style={styles.subtitle}>Staff & Admin Portal</Text>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="admin@irontemple.com"
            placeholderTextColor="#555"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor="#555"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.loginBtnText}>Sign In →</Text>
            }
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>© 2026 IRON TEMPLE · Gym Management System</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex:1, backgroundColor:'#090909' },
  inner:       { flex:1, alignItems:'center', justifyContent:'center', padding:20 },
  logoBox:     { width:72, height:72, borderRadius:18, backgroundColor:'#f5c518', alignItems:'center', justifyContent:'center', marginBottom:14, shadowColor:'#f5c518', shadowOpacity:0.4, shadowRadius:16, elevation:8 },
  logoEmoji:   { fontSize:32 },
  title:       { fontSize:32, fontWeight:'900', color:'#fff', letterSpacing:-1, marginBottom:4 },
  highlight:   { color:'#f5c518' },
  subtitle:    { fontSize:13, color:'#666', marginBottom:36 },
  card:        { width:'100%', backgroundColor:'#161616', borderRadius:18, padding:24, borderWidth:1, borderColor:'rgba(245,197,24,0.2)', shadowColor:'#f5c518', shadowOpacity:0.1, shadowRadius:20, elevation:6 },
  cardTitle:   { fontSize:18, fontWeight:'700', color:'#fff', marginBottom:20 },
  label:       { fontSize:11, fontWeight:'700', color:'#666', textTransform:'uppercase', letterSpacing:0.8, marginBottom:6 },
  input:       { backgroundColor:'#111', borderWidth:1, borderColor:'#2a2a2a', borderRadius:10, padding:13, color:'#fff', fontSize:15, marginBottom:16 },
  loginBtn:    { backgroundColor:'#f5c518', borderRadius:12, padding:15, alignItems:'center', marginTop:6 },
  loginBtnDisabled: { opacity:0.6 },
  loginBtnText:{ fontSize:15, fontWeight:'800', color:'#000' },
  errorBox:    { backgroundColor:'#450a0a', borderRadius:8, padding:11, marginBottom:16, borderWidth:1, borderColor:'#7f1d1d' },
  errorText:   { color:'#ef4444', fontSize:13 },
  footer:      { color:'#333', fontSize:11, marginTop:32 },
});
