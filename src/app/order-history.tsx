import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useProducts } from '../context/products';

const FILTERS = ['All', 'Delivered', 'Processing', 'Cancelled'] as const;

type Filter = (typeof FILTERS)[number];

export default function OrderHistoryScreen() {
  const { orders } = useProducts();
  const [filter, setFilter] = useState<Filter>('All');
  const filteredOrders = filter === 'All' ? orders : orders.filter(order => order.status === filter);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 px-5 pb-8"
      showsVerticalScrollIndicator={false}>
      <View>
        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
          className="mb-2 self-start active:opacity-70">
          <Text className="text-sm font-semibold text-primary">�+? Profile</Text>
        </Pressable>
        <Text className="text-[26px] font-bold tracking-tight text-foreground">Order history</Text>
        <Text className="mt-1 text-sm text-muted">Track and review your past orders.</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pr-2">
        {FILTERS.map(option => {
          const active = option === filter;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(option)}
              className={`rounded-full border px-4 py-2 active:opacity-70 ${
                active ? 'border-primary bg-primary' : 'border-gray-200 bg-surface'
              }`}>
              <Text className={`text-[13px] font-semibold ${active ? 'text-white' : 'text-muted'}`}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="gap-3">
        {filteredOrders.map(order => (
          <View key={order.id} className="rounded-2xl border border-gray-200 bg-surface p-4">
            <Text className="text-[15px] font-bold text-foreground">Order #{order.id}</Text>
            <Text className="mt-1 text-xs text-muted">{order.date}</Text>
            <Text className="mt-2 text-sm text-foreground">{order.total}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
