import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useProducts, type OrderStatus } from '../context/products';

const FILTERS = ['All', 'Delivered', 'Processing', 'Cancelled'] as const;

type Filter = (typeof FILTERS)[number];

const STATUS_CLASSES: Record<OrderStatus, { badge: string; text: string }> = {
  Delivered: { badge: 'bg-primary/10', text: 'text-primary' },
  Processing: { badge: 'bg-accent/15', text: 'text-foreground' },
  Cancelled: { badge: 'bg-gray-100', text: 'text-muted' },
};

function OrderCard({ order }: { order: ReturnType<typeof useProducts>["orders"][number] }) {
  const status = STATUS_CLASSES[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <View className="rounded-2xl border border-gray-200 bg-surface p-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-[15px] font-bold text-foreground">Order #{order.id}</Text>
          <Text className="mt-0.5 text-xs text-muted">{order.date}</Text>
        </View>
        <View className={`rounded-full px-2.5 py-1 ${status.badge}`}>
          <Text className={`text-[11px] font-bold ${status.text}`}>{order.status}</Text>
        </View>
      </View>

      <View className="mt-3.5 gap-0.5">
        <Text className="text-[13px] font-semibold leading-[18px] text-foreground" numberOfLines={2}>
          {order.items.map(item => item.name).join(', ')}
        </Text>
        <Text className="text-xs text-muted">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </Text>
      </View>

      <View className="my-3.5 h-px bg-gray-200" />

      <View className="flex-row items-center justify-between gap-3">
        <View>
          <Text className="text-[11px] text-muted">Total</Text>
          <Text className="mt-0.5 text-base font-bold text-foreground">{order.total}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: '/track-order',
              params: {
                id: order.id,
                items: order.items.map(item => item.name).join(', '),
                total: order.total,
                date: order.date,
                status: order.status,
                address: order.address,
              },
            })
          }
          className="rounded-xl bg-primary px-4 py-2.5 active:opacity-70">
          <Text className="text-[13px] font-semibold text-white">View details</Text>
        </Pressable>
      </View>
    </View>
  );
}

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

      {filteredOrders.length > 0 ? (
        <View className="gap-3">
          {filteredOrders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </View>
      ) : (
        <View className="items-center gap-1.5 rounded-2xl border border-gray-200 bg-surface px-6 py-12">
          <Text className="text-base font-semibold text-foreground">No {filter.toLowerCase()} orders</Text>
          <Text className="text-center text-[13px] text-muted">
            Orders with this status will show up here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
