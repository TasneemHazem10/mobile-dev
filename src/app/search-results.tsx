import { ScrollView, Text, View } from 'react-native';
import { ProductCard } from '@/components/ProductCardSearch';
import { products } from '@/data/products';

export default function SearchResultsScreen() {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-3 px-5 pb-8"
      showsVerticalScrollIndicator={false}>
      <View className="mb-1">
        <Text className="text-[26px] font-bold tracking-tight text-foreground">Search results</Text>
        <Text className="mt-1 text-sm text-muted">Browse all clothes</Text>
      </View>

      {products.map(product => <ProductCard key={product.id} product={product} />)}
    </ScrollView>
  );
}
