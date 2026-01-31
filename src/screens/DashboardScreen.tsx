/**
 * Dashboard: user list from Swift native module, pagination, filters by age and location.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getUsers } from '../services/userService';
import type { User } from '../types/user';
import { UserCard } from '../components/UserCard';
import type { RootStackParamList } from '../navigation/types';

const PAGE_SIZE = 20;

type DashboardNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'Dashboard'
>;

function filterUsers(
  users: User[],
  ageFilter: string,
  locationFilter: string,
): User[] {
  return users.filter(u => {
    const ageMatch =
      !ageFilter.trim() ||
      (() => {
        const n = parseInt(ageFilter.trim(), 10);
        if (Number.isNaN(n)) return true;
        return u.age === n;
      })();
    const loc = `${u.address?.city ?? ''} ${
      u.address?.state ?? ''
    }`.toLowerCase();
    const locationMatch =
      !locationFilter.trim() ||
      loc.includes(locationFilter.trim().toLowerCase());
    return ageMatch && locationMatch;
  });
}

export function DashboardScreen(): React.JSX.Element {
  const navigation = useNavigation<DashboardNavProp>();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ageFilter, setAgeFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    loadPage(0, false);
  }, []);

  const loadPage = useCallback(async (currentSkip: number, append: boolean) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);
      const response = await getUsers(PAGE_SIZE, currentSkip);
      console.log('response', response);

      const newUsers = response.users ?? [];
      setTotal(response.total ?? 0);
      if (append) {
        setUsers(prev => [...prev, ...newUsers]);
      } else {
        setUsers(newUsers);
      }
      setSkip(currentSkip + newUsers.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load users');
      if (!append) setUsers([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setSkip(0);
    loadPage(0, false).finally(() => setRefreshing(false));
  }, [loadPage]);

  const onEndReached = useCallback(() => {
    if (loadingMore || loading || users.length >= total) return;
    loadPage(skip, true);
  }, [loadPage, loading, loadingMore, skip, total, users.length]);

  const openUserDetails = useCallback(
    (userId: number) => {
      navigation.navigate('UserDetails', { userId });
    },
    [navigation],
  );

  const filteredUsers = filterUsers(users, ageFilter, locationFilter);

  const renderItem = useCallback(
    ({ item }: { item: User }) => (
      <UserCard user={item} onPress={() => openUserDetails(item.id)} />
    ),
    [openUserDetails],
  );

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" />
      </View>
    );
  }, [loadingMore]);

  if (loading && users.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.message}>Loading users…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextInput
          style={styles.input}
          placeholder="Filter by age"
          placeholderTextColor="#999"
          value={ageFilter}
          onChangeText={setAgeFilter}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Filter by city or state"
          placeholderTextColor="#999"
          value={locationFilter}
          onChangeText={setLocationFilter}
        />
      </View>
      {error ? (
        <View style={styles.centered}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.3}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {users.length === 0 ? 'No users.' : 'No users match the filters.'}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filters: {
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    fontSize: 16,
    color: '#1a1a1a',
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 24,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  message: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  error: {
    fontSize: 16,
    color: '#c00',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  empty: {
    textAlign: 'center',
    padding: 32,
    fontSize: 16,
    color: '#666',
  },
});
