import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ProductCard } from '@/components/ProductCardSearch';
import { products } from '@/data/products';

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export default function SearchResultsScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const query = (q ?? '').trim();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-3 px-5 pb-8"
      showsVerticalScrollIndicator={false}>
      <View className="mb-1">
        <Text className="text-[26px] font-bold tracking-tight text-foreground">Search results</Text>
        <Text className="mt-1 text-sm text-muted">
          {query ? `Showing results for "${query}"` : `Clothes A� ${products.length} items`}
        </Text>
      </View>

      {products.map(product => <ProductCard key={product.id} product={product} />)}
    </ScrollView>
  );
}
