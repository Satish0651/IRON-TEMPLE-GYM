import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, SafeAreaView, StatusBar, Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../api/client';

const PLANS = ['Monthly', 'Quarterly', 'Yearly'];
const PLAN_DAYS = { Monthly: 30, Quarterly: 90, Yearly: 365 };

const addDays = (dateStr, days) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' });
};

const todayStr = () => new Date().toISOString().split('T')[0];

export default function AddMemberScreen() {
  const navigation = useNavigation();
  const route      = useRoute();
  const onDone     = route.params?.onDone;

  const [form, setForm] = useState({
    name: '', phone: '', age: '', plan: 'Monthly', start_date: todayStr(),
  });
  const [endPreview, setEndPreview] = useState('');
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    if (form.start_date && form.plan) {
      setEndPreview(addDays(form.start_date, PLAN_DAYS[form.plan]));
    }
  }, [form.start_date, form.plan]);

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.age) {
      Alert.alert('Missing Fields', 'Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/members', form);
      Alert.alert('✅ Success', `${form.name} added successfully!`, [
        { text: 'OK', onPress: () => { if (onDone) onDone(); navigation.goBack(); } }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090909" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Member</Text>
        <View style={{ width:60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field label="Full Name *" placeholder="John Doe" value={form.name} onChangeText={v => setForm({...form,name:v})} />
        <Field label="Phone Number *" placeholder="9876543210" value={form.phone} onChangeText={v => setForm({...form,phone:v})} keyboardType="phone-pad" />
        <Field label="Age *" placeholder="25" value={form.age} onChangeText={v => setForm({...form,age:v})} keyboardType="numeric" />
        <Field label="Start Date" value={form.start_date} onChangeText={v => setForm({...form,start_date:v})} placeholder="YYYY-MM-DD" />

        {/* Plan Selector */}
        <Text style={styles.label}>Membership Plan *</Text>
        <View style={styles.planRow}>
          {PLANS.map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.planBtn, form.plan === p && styles.planBtnActive]}
              onPress={() => setForm({...form, plan: p})}
            >
              <Text style={[styles.planBtnText, form.plan === p && styles.planBtnTextActive]}>
                {p === 'Monthly' ? '📅' : p === 'Quarterly' ? '🗓' : '🏆'} {p}
              </Text>
              <Text style={[styles.planDuration, form.plan === p && { color:'#f5c518' }]}>
                {PLAN_DAYS[p]} days
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* End Date Preview */}
        {endPreview ? (
          <View style={styles.endDateBox}>
            <Text style={styles.endDateLabel}>📅 AUTO CALCULATED END DATE</Text>
            <Text style={styles.endDateValue}>{endPreview}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#000" />
            : <Text style={styles.submitBtnText}>✅ Add Member</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor="#555"
        autoCapitalize="none"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex:1, backgroundColor:'#090909' },
  header:      { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:20, paddingBottom:12, borderBottomWidth:1, borderBottomColor:'#1a1a1a' },
  backBtn:     { paddingVertical:6, paddingRight:12 },
  backText:    { color:'#f5c518', fontWeight:'700', fontSize:14 },
  headerTitle: { fontSize:17, fontWeight:'800', color:'#fff' },
  scroll:      { flex:1 },
  content:     { padding:20, paddingBottom:40 },
  label:       { fontSize:11, fontWeight:'700', color:'#666', textTransform:'uppercase', letterSpacing:0.8, marginBottom:8 },
  input:       { backgroundColor:'#161616', borderWidth:1, borderColor:'#2a2a2a', borderRadius:12, padding:14, color:'#fff', fontSize:15 },
  planRow:     { flexDirection:'row', gap:8, marginBottom:20 },
  planBtn:     { flex:1, backgroundColor:'#161616', borderRadius:12, padding:12, alignItems:'center', borderWidth:1, borderColor:'#2a2a2a' },
  planBtnActive: { backgroundColor:'rgba(245,197,24,0.12)', borderColor:'rgba(245,197,24,0.4)' },
  planBtnText: { color:'#777', fontWeight:'700', fontSize:12, marginBottom:4 },
  planBtnTextActive: { color:'#f5c518' },
  planDuration:{ color:'#555', fontSize:11 },
  endDateBox:  { backgroundColor:'rgba(245,197,24,0.08)', borderRadius:12, padding:16, marginBottom:24, borderWidth:1, borderColor:'rgba(245,197,24,0.25)', flexDirection:'row', alignItems:'center', gap:12 },
  endDateLabel:{ fontSize:10, fontWeight:'700', color:'#666', textTransform:'uppercase', letterSpacing:0.8, marginBottom:4 },
  endDateValue:{ fontSize:16, fontWeight:'800', color:'#f5c518' },
  submitBtn:   { backgroundColor:'#f5c518', borderRadius:14, padding:17, alignItems:'center' },
  submitBtnDisabled: { opacity:0.6 },
  submitBtnText: { color:'#000', fontWeight:'800', fontSize:15 },
});
