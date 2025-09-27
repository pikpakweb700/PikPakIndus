// app/details.tsx
import React, { useEffect, useState, useLayoutEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router, useNavigation } from "expo-router";
import {
  View,
  Image,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import he from "he";
import {
  fetchProductById,
  loadWishlist,
  toggleWishlistItem,
  Product,
} from "./utils/api";

const Details = () => {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const navigation = useNavigation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<number[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Product Details",
      headerBackTitle: "Back",
      headerTintColor: "#1f2937",
      headerTitleStyle: { fontSize: 16, fontWeight: "600" },
      headerStyle: { backgroundColor: "#fff" },
      headerShadowVisible: false,
    });
  }, [navigation]);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError("Invalid product ID");
        setLoading(false);
        return;
      }
      try {
        const productData = await fetchProductById(parseInt(id));
        setProduct(productData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // Load wishlist
  useEffect(() => {
    const load = async () => {
      const storedWishlist = await loadWishlist();
      setWishlist(storedWishlist);
    };
    load();
  }, []);

  // Toggle wishlist
  const toggleWishlist = async () => {
    const updatedWishlist = await toggleWishlistItem(parseInt(id), wishlist);
    setWishlist(updatedWishlist);
  };

  // Share product
  const handleShare = async () => {
    if (product) {
      try {
        await Share.share({
          message: `Check out ${
            product.name
          } on PikPak!\nhttps://pikpak-ind.com/product-detail/${
            product.slug || product.id
          }`,
          title: product.name,
        });
      } catch (error) {
        console.error("Error sharing product:", error);
      }
    }
  };

  // Clean description
  const cleanDescription = (description: string) => {
    const decodedDescription = he.decode(description);
    return decodedDescription.replace(/<\/?[^>]+(>|$)/g, "");
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text className="text-red-500 text-lg mt-4">
          {error || "Product not found"}
        </Text>
        <TouchableOpacity
          className="mt-4 bg-blue-500 px-4 py-2 rounded"
          onPress={() => {
            setError(null);
            setLoading(true);
            fetchProductById(parseInt(id))
              .then(setProduct)
              .catch((err) => setError(err.message))
              .finally(() => setLoading(false));
          }}
        >
          <Text className="text-white">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="relative bg-gray-50 pb-4">
          <Image
            source={{
              uri: `https://pikpak-ind.com/public/${product.original_image}`,
            }}
            className="w-full h-96"
            resizeMode="contain"
            onError={() =>
              console.log(`Failed to load image for product ${product.id}`)
            }
          />
          <View className="absolute right-4 top-4 flex-row space-x-3">
            <TouchableOpacity
              className="bg-white w-12 h-12 mr-2 rounded-full justify-center items-center"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                overflow: "hidden",
              }}
              onPress={handleShare}
            >
              <Ionicons
                name={Platform.OS === "ios" ? "share-social" : "share-social"}
                size={24}
                color="#1f2937"
              />
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-white w-12 h-12 rounded-full justify-center items-center"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                overflow: "hidden",
              }}
              onPress={toggleWishlist}
            >
              <Ionicons
                name={wishlist.includes(product.id) ? "heart" : "heart-outline"}
                size={24}
                color={wishlist.includes(product.id) ? "#ef4444" : "#1f2937"}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View className="mx-4 -mt-6 bg-white rounded-xl p-6 shadow-sm">
          <View className="border-b border-gray-100 pb-4 mb-4">
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              {he.decode(product.name)}
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-base text-gray-500">
                SKU: {product.sku}
              </Text>
            </View>
          </View>
          <View>
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Product Description
            </Text>
            {product.long_description ? (
              <Text className="text-gray-600 leading-6">
                {cleanDescription(product.long_description)}
              </Text>
            ) : (
              <Text className="text-gray-400 italic">
                No description available
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Details;
