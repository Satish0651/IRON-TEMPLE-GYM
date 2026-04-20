import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, RefreshControl, SafeAreaView, StatusBar, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../api/client';

const FILTERS = ['All', 'Active', 'Expired'];

function MemberCard({ item, onPay }) {
  const isActive = new Date(item.end_date) >= new Date();
  const endDateStr = new Date(item.end_date).toLocaleDateString('en-IN', {
    day:'2-digit', month:'short', year:'numeric',
  });
  const planColors = { Monthly:'#3b82f6', Quarterly:'#a855f7', Yearly:'#f5c518' };

  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex:1 }}>
          <Text style={styles.memberName}>{item.name}</Text>
          <Text style={styles.memberPhone}>{item.phone} · Age {item.age}</Text>
        </View>
        <View style={[styles.statusBadge, isActive ? styles.activeBadge : styles.expiredBadge]}>
          <Text style={[styles.statusText, { color: isActive ? '#22c55e' : '#ef4444' }]}>
            {isActive ? 'Active' : 'Expired'}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={[styles.planBadge, { backgroundColor: `${planColors[item.plan] || '#666'}20`, borderColor: `${planColors[item.plan] || '#666'}40` }]}>
          <Text style={[styles.planText, { color: planColors[item.plan] || '#666' }]}>{item.plan}</Text>
        </View>
        <Text style={styles.endDate}>Expires: {endDateStr}</Text>
        <TouchableOpacity style={styles.payBtn} onPress={() => onPay(item)}>
          <Text style={styles.payBtnText}>💳 Pay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function MemberListScreen() {
  const navigation = useNavigation();
  const [members, setMembers]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('All');

  const fetchMembers = useCallback(async () => {
    try {
      const { data } = await api.get('/members', { params: { search, status: filter } });
      setMembers(data.members || []);
    } catch (e) {
      console.error('Fetch members error:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const t = setTimeout(fetchMembers, 300);
    return () => clearTimeout(t);
  }, [fetchMembers]);

  const onRefresh = () => { setRefreshing(true); fetchMembers(); };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#f5c518" />
      <Text style={styles.loadingText}>Loading members…</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090909" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Members <Text style={styles.count}>({members.length})</Text></Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddMember', { onDone: fetchMembers })}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or phone…"
          placeholderTextColor="#555"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={members}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <MemberCard
            item={item}
            onPay={() => navigation.navigate('Payment', { member: item, onDone: fetchMembers })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f5c518" />}
        contentContainerStyle={[styles.list, !members.length && styles.emptyList]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyText}>
              {search ? `No members found for "${search}"` : 'No members yet'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex:1, backgroundColor:'#090909' },
  center:       { flex:1, backgroundColor:'#090909', alignItems:'center', justifyContent:'center' },
  loadingText:  { color:'#555', marginTop:12, fontSize:14 },
  header:       { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:20, paddingBottom:12 },
  headerTitle:  { fontSize:24, fontWeight:'800', color:'#fff' },
  count:        { color:'#f5c518', fontSize:18 },
  addBtn:       { backgroundColor:'#f5c518', borderRadius:10, paddingHorizontal:16, paddingVertical:8 },
  addBtnText:   { color:'#000', fontWeight:'800', fontSize:14 },
  searchBox:    { flexDirection:'row', alignItems:'center', backgroundColor:'#161616', borderRadius:12, marginHorizontal:16, marginBottom:12, paddingHorizontal:14, borderWidth:1, borderColor:'#2a2a2a' },
  searchIcon:   { fontSize:16, marginRight:8 },
  searchInput:  { flex:1, color:'#fff', fontSize:14, paddingVertical:12 },
  filterRow:    { flexDirection:'row', marginHorizontal:16, marginBottom:12, backgroundColor:'#161616', borderRadius:10, padding:3, gap:3 },
  filterTab:    { flex:1, paddingVertical:8, alignItems:'center', borderRadius:8 },
  filterTabActive: { backgroundColor:'#f5c518' },
  filterTabText:   { fontSize:13, fontWeight:'600', color:'#777' },
  filterTabTextActive: { color:'#000' },
  list:         { paddingHorizontal:16, paddingBottom:20 },
  emptyList:    { flex:1, justifyContent:'center' },
  card:         { backgroundColor:'#161616', borderRadius:14, padding:16, marginBottom:12, borderWidth:1, borderColor:'#1f1f1f' },
  cardRow:      { flexDirection:'row', alignItems:'center', marginBottom:12 },
  avatar:       { width:42, height:42, borderRadius:21, backgroundColor:'rgba(245,197,24,0.15)', alignItems:'center', justifyContent:'center', marginRight:12, borderWidth:1, borderColor:'rgba(245,197,24,0.3)' },
  avatarText:   { color:'#f5c518', fontWeight:'800', fontSize:16 },
  memberName:   { color:'#fff', fontWeight:'700', fontSize:15 },
  memberPhone:  { color:'#777', fontSize:12, marginTop:2, fontFamily:'monospace' },
  statusBadge:  { paddingHorizontal:10, paddingVertical:4, borderRadius:999 },
  activeBadge:  { backgroundColor:'rgba(34,197,94,0.12)', borderWidth:1, borderColor:'rgba(34,197,94,0.2)' },
  expiredBadge: { backgroundColor:'rgba(239,68,68,0.12)', borderWidth:1, borderColor:'rgba(239,68,68,0.2)' },
  statusText:   { fontSize:11, fontWeight:'700' },
  cardFooter:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  planBadge:    { paddingHorizontal:10, paddingVertical:4, borderRadius:999, borderWidth:1 },
  planText:     { fontSize:11, fontWeight:'700' },
  endDate:      { color:'#555', fontSize:11, flex:1, textAlign:'center' },
  payBtn:       { backgroundColor:'rgba(245,197,24,0.15)', borderRadius:8, paddingHorizontal:12, paddingVertical:6, borderWidth:1, borderColor:'rgba(245,197,24,0.3)' },
  payBtnText:   { color:'#f5c518', fontWeight:'700', fontSize:12 },
  emptyState:   { alignItems:'center', justifyContent:'center', paddingVertical:60 },
  emptyIcon:    { fontSize:48, marginBottom:12, opacity:0.4 },
  emptyText:    { color:'#555', fontSize:14 },
});
