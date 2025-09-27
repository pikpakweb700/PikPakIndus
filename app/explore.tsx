// app/products.tsx
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useFocusEffect } from "expo-router";
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Image,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import he from "he";
import { Card } from "@/components/ui/card";
import {
  fetchProductsByCategory,
  loadWishlist,
  toggleWishlistItem,
  Product,
  Pagination,
} from "./utils/api";

const Products = () => {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [perPage, setPerPage] = useState<number>(10);
  const [page, setPage] = useState(1);
  const [wishlist, setWishlist] = useState<number[]>([]);

  // Fetch products
  const fetchProducts = useCallback(
    async (pageNum: number, query: string = "", append = false) => {
      if (!id) {
        setError("Invalid category ID");
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      try {
        setLoading(!append);
        setLoadingMore(append);
        const { data, pagination } = await fetchProductsByCategory(
          id,
          pageNum,
          query,
          perPage
        );
        setProducts((prev) => (append ? [...prev, ...data] : data));
        setPagination(pagination);
      } catch (error: any) {
        setError(error.message);
        setProducts([]);
        setPagination(null);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [id, perPage]
  );

  // Load wishlist
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const storedWishlist = await loadWishlist();
        setWishlist(storedWishlist);
      };
      load();
    }, [])
  );

  // Initial fetch and refresh on per_page change
  useEffect(() => {
    setPage(1);
    fetchProducts(1, searchQuery);
  }, [id, perPage, fetchProducts]);

  // Handle search
  const handleSearch = () => {
    setPage(1);
    fetchProducts(1, searchQuery);
  };

  // Load more products
  const loadMoreProducts = () => {
    if (pagination && page < pagination.last_page && !loadingMore) {
      setPage((prev) => prev + 1);
      fetchProducts(page + 1, searchQuery, true);
    }
  };

  // Toggle wishlist
  const toggleWishlist = async (productId: number) => {
    const updatedWishlist = await toggleWishlistItem(productId, wishlist);
    setWishlist(updatedWishlist);
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-red-500 text-lg">{error}</Text>
        <TouchableOpacity
          className="mt-4 bg-blue-500 px-4 py-2 rounded"
          onPress={() => {
            setError(null);
            setPage(1);
            fetchProducts(1, searchQuery);
          }}
        >
          <Text className="text-white">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="relative h-56 overflow-hidden">
        <TouchableOpacity
          className="absolute top-12 left-4 z-10 p-2"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Image
          source={require("assets/images/title-banner.jpg")}
          className="w-full h-full"
          resizeMode="cover"
        />
        <View className="absolute inset-0 bg-black/30 justify-center items-center">
          <Text className="text-3xl font-bold text-white text-center">
            {(name && he.decode(name)) || "All Products"}
          </Text>
        </View>
      </View>

      <View className="px-4 bg-white py-2">
        <View className="flex-row items-center justify-between pb-3 pt-3">
          <View className="flex-1 flex-row items-center bg-gray-100 rounded-xl px-4 h-12 mr-2">
            <TextInput
              className="flex-1 h-full text-gray-900 text-base"
              placeholder="Search products..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={{ paddingVertical: 0, includeFontPadding: false }}
            />
            <TouchableOpacity onPress={handleSearch}>
              <Ionicons
                name="search"
                size={20}
                color="#111"
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>
          <View className="bg-gray-100 rounded-xl h-12 justify-center items-center">
            <Picker
              selectedValue={perPage}
              style={styles.picker}
              onValueChange={(itemValue: number) => setPerPage(itemValue)}
            >
              <Picker.Item label="10" value={10} />
              <Picker.Item label="20" value={20} />
              <Picker.Item label="30" value={30} />
            </Picker>
          </View>
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={{ padding: 8 }}
        onEndReached={loadMoreProducts}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#111" />
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View className="w-1/2 p-2">
            <Card className="bg-white rounded-xl overflow-hidden shadow-sm">
              <TouchableOpacity
                className="absolute top-2 right-2 z-10 bg-white/80 p-1 rounded-full"
                onPress={() => toggleWishlist(item.id)}
              >
                <Ionicons
                  name={wishlist.includes(item.id) ? "heart" : "heart-outline"}
                  size={20}
                  color={wishlist.includes(item.id) ? "#ef4444" : "#374151"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/details",
                    params: { id: item.id.toString(), name: item.name },
                  })
                }
              >
                <View className="aspect-square bg-white">
                  <Image
                    source={{
                      uri: `https://pikpak-ind.com/public/${item.original_image}`,
                    }}
                    className="w-full h-full"
                    resizeMode="contain"
                    onError={() =>
                      console.log(`Failed to load image for product ${item.id}`)
                    }
                  />
                </View>
                <View className="p-3">
                  <Text
                    className="text-gray-900 font-medium mb-1 text-center"
                    numberOfLines={1}
                  >
                    {he.decode(item.name)}
                  </Text>
                  <Text className="text-gray-500 text-sm text-center mb-1">
                    SKU: {item.sku}
                  </Text>
                </View>
              </TouchableOpacity>
            </Card>
          </View>
        )}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center p-8">
            <Ionicons name="search-off" size={48} color="#9CA3AF" />
            <Text className="text-gray-500 text-lg mt-4">
              No products found matching your criteria
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  picker: {
    height: 48,
    width: 100,
    color: "#111",
  },
});

export default Products;
