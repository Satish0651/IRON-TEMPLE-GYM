import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, SafeAreaView,
  StatusBar, Alert, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../api/client';

const METHODS = [
  { key: 'Cash', icon: '💵' },
  { key: 'UPI',  icon: '📱' },
  { key: 'Card', icon: '💳' },
];

export default function PaymentScreen() {
  const navigation = useNavigation();
  const route      = useRoute();
  const { member, onDone } = route.params;

  const [amount, setAmount]   = useState('');
  const [method, setMethod]   = useState('Cash');
  const [loading, setLoading] = useState(false);

  const isExpired = new Date(member.end_date) < new Date();
  const endDateStr = new Date(member.end_date).toLocaleDateString('en-IN', {
    day:'2-digit', month:'long', year:'numeric',
  });

  // Calculate what the new end date would be after payment
  const PLAN_DAYS = { Monthly:30, Quarterly:90, Yearly:365 };
  const baseDate = isExpired ? new Date() : new Date(member.end_date);
  baseDate.setDate(baseDate.getDate() + (PLAN_DAYS[member.plan] || 30));
  const newEndPreview = baseDate.toLocaleDateString('en-IN', {
    day:'2-digit', month:'long', year:'numeric',
  });

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid payment amount');
      return;
    }
    setLoading(true);
    try {
      await api.post('/payments', { member_id: member.id, amount: parseFloat(amount), method });
      Alert.alert(
        '✅ Payment Successful!',
        `Payment of ₹${parseFloat(amount).toLocaleString('en-IN')} recorded.\n\nMembership extended to ${newEndPreview}.\n\nConfirmation SMS sent to ${member.phone} 📱`,
        [{ text: 'Done', onPress: () => { if (onDone) onDone(); navigation.goBack(); } }]
      );
    } catch (err) {
      Alert.alert('Payment Failed', err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090909" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Record Payment</Text>
        <View style={{ width:60 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={{flex:1}}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* Member Info Card */}
          <View style={styles.memberCard}>
            <View style={styles.memberAvatar}>
              <Text style={styles.avatarText}>{member.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex:1 }}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberSub}>{member.phone}</Text>
              <View style={styles.memberMeta}>
                <Text style={styles.planTag}>{member.plan}</Text>
                <Text style={[styles.statusTag, isExpired ? styles.expiredTag : styles.activeTag]}>
                  {isExpired ? '⏰ Expired' : '✅ Active'}
                </Text>
              </View>
            </View>
          </View>

          {/* Current / New end date */}
          <View style={styles.datesRow}>
            <View style={styles.datePill}>
              <Text style={styles.datePillLabel}>CURRENT END</Text>
              <Text style={[styles.datePillValue, isExpired && { color:'#ef4444' }]}>{endDateStr}</Text>
            </View>
            <Text style={{ color:'#555', fontSize:20 }}>→</Text>
            <View style={[styles.datePill, styles.datePillNew]}>
              <Text style={styles.datePillLabel}>NEW END</Text>
              <Text style={[styles.datePillValue, { color:'#22c55e' }]}>{newEndPreview}</Text>
            </View>
          </View>

          {/* Amount */}
          <Text style={styles.label}>Payment Amount (₹) *</Text>
          <View style={styles.amountBox}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#444"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              autoFocus
            />
          </View>

          {/* Quick Amounts */}
          <View style={styles.quickRow}>
            {[500,1000,1500,2000,3000,5000].map(a => (
              <TouchableOpacity key={a} style={styles.quickBtn} onPress={() => setAmount(String(a))}>
                <Text style={styles.quickText}>₹{a.toLocaleString('en-IN')}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Payment Method */}
          <Text style={[styles.label, { marginTop:8 }]}>Payment Method *</Text>
          <View style={styles.methodRow}>
            {METHODS.map(({ key, icon }) => (
              <TouchableOpacity
                key={key}
                style={[styles.methodBtn, method===key && styles.methodBtnActive]}
                onPress={() => setMethod(key)}
              >
                <Text style={styles.methodIcon}>{icon}</Text>
                <Text style={[styles.methodText, method===key && styles.methodTextActive]}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnOff]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.submitText}>✅ Confirm Payment</Text>
            }
          </TouchableOpacity>

          <Text style={styles.smsNote}>📱 A confirmation SMS will be sent to {member.phone}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex:1, backgroundColor:'#090909' },
  header:       { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:20, paddingBottom:12, borderBottomWidth:1, borderBottomColor:'#1a1a1a' },
  backBtn:      { paddingVertical:6, paddingRight:12 },
  backText:     { color:'#f5c518', fontWeight:'700', fontSize:14 },
  headerTitle:  { fontSize:17, fontWeight:'800', color:'#fff' },
  scroll:       { flex:1 },
  content:      { padding:20, paddingBottom:40 },
  // Member card
  memberCard:   { flexDirection:'row', alignItems:'center', backgroundColor:'#161616', borderRadius:16, padding:16, marginBottom:16, borderWidth:1, borderColor:'rgba(245,197,24,0.2)' },
  memberAvatar: { width:48, height:48, borderRadius:24, backgroundColor:'rgba(245,197,24,0.15)', alignItems:'center', justifyContent:'center', marginRight:14, borderWidth:1, borderColor:'rgba(245,197,24,0.3)' },
  avatarText:   { color:'#f5c518', fontWeight:'800', fontSize:20 },
  memberName:   { color:'#fff', fontWeight:'700', fontSize:16 },
  memberSub:    { color:'#666', fontSize:12, marginTop:2, fontFamily:'monospace' },
  memberMeta:   { flexDirection:'row', gap:8, marginTop:6 },
  planTag:      { backgroundColor:'rgba(245,197,24,0.1)', color:'#f5c518', fontSize:11, fontWeight:'700', paddingHorizontal:8, paddingVertical:3, borderRadius:999 },
  statusTag:    { fontSize:11, fontWeight:'700', paddingHorizontal:8, paddingVertical:3, borderRadius:999 },
  activeTag:    { backgroundColor:'rgba(34,197,94,0.12)', color:'#22c55e' },
  expiredTag:   { backgroundColor:'rgba(239,68,68,0.12)', color:'#ef4444' },
  // Dates
  datesRow:     { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:20, gap:8 },
  datePill:     { flex:1, backgroundColor:'#161616', borderRadius:12, padding:12, alignItems:'center', borderWidth:1, borderColor:'#2a2a2a' },
  datePillNew:  { borderColor:'rgba(34,197,94,0.2)', backgroundColor:'rgba(34,197,94,0.05)' },
  datePillLabel:{ fontSize:9, fontWeight:'700', color:'#555', textTransform:'uppercase', letterSpacing:0.8, marginBottom:4 },
  datePillValue:{ fontSize:12, fontWeight:'700', color:'#fff', textAlign:'center' },
  // Amount
  label:        { fontSize:11, fontWeight:'700', color:'#666', textTransform:'uppercase', letterSpacing:0.8, marginBottom:8 },
  amountBox:    { flexDirection:'row', alignItems:'center', backgroundColor:'#161616', borderRadius:14, borderWidth:1, borderColor:'rgba(245,197,24,0.3)', marginBottom:12, paddingHorizontal:16 },
  rupee:        { fontSize:28, fontWeight:'800', color:'#f5c518', marginRight:4 },
  amountInput:  { flex:1, fontSize:40, fontWeight:'800', color:'#fff', paddingVertical:16 },
  quickRow:     { flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:20 },
  quickBtn:     { backgroundColor:'#161616', borderRadius:8, paddingHorizontal:12, paddingVertical:7, borderWidth:1, borderColor:'#2a2a2a' },
  quickText:    { color:'#888', fontSize:12, fontWeight:'600' },
  // Methods
  methodRow:    { flexDirection:'row', gap:10, marginBottom:24 },
  methodBtn:    { flex:1, backgroundColor:'#161616', borderRadius:12, padding:14, alignItems:'center', borderWidth:1, borderColor:'#2a2a2a' },
  methodBtnActive: { backgroundColor:'rgba(245,197,24,0.12)', borderColor:'rgba(245,197,24,0.4)' },
  methodIcon:   { fontSize:22, marginBottom:4 },
  methodText:   { color:'#777', fontWeight:'700', fontSize:12 },
  methodTextActive: { color:'#f5c518' },
  // Submit
  submitBtn:    { backgroundColor:'#f5c518', borderRadius:14, padding:17, alignItems:'center', marginBottom:12 },
  submitBtnOff: { opacity:0.6 },
  submitText:   { color:'#000', fontWeight:'800', fontSize:15 },
  smsNote:      { textAlign:'center', color:'#555', fontSize:12 },
});
