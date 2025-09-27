// app/wishlist.tsx
import React, { useEffect, useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import he from "he";
import {
  fetchProductsByIds,
  loadWishlist,
  toggleWishlistItem,
  Product,
} from "./utils/api";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [inquiryData, setInquiryData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  // Load wishlist and products
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setLoading(true);
        try {
          const storedWishlist = await loadWishlist();
          setWishlist(storedWishlist);

          if (storedWishlist.length > 0) {
            const fetchedProducts = await fetchProductsByIds(storedWishlist);
            setProducts(fetchedProducts);
          } else {
            setProducts([]);
          }
        } catch (error: any) {
          setError(error.message);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }, [])
  );

  // Submit inquiry
  const handleSubmitInquiry = async () => {
    setLoadingSubmit(true);
    try {
      if (!inquiryData.name || !inquiryData.email || !inquiryData.phone) {
        Alert.alert("Error", "Please fill in all required fields");
        return;
      }

      const payload = {
        inquiry: {
          ...inquiryData,
          products: wishlist,
        },
      };

      const response = await fetch(`${API_BASE_URL}/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await AsyncStorage.removeItem("wishlist");
        setWishlist([]);
        setProducts([]);
        setInquiryData({ name: "", email: "", phone: "", message: "" });
        Alert.alert("Success", "Inquiry submitted successfully!");
      } else {
        throw new Error("Failed to submit inquiry");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to submit inquiry");
    } finally {
      setLoadingSubmit(false);
    }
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
            setLoading(true);
            loadWishlist().then((storedWishlist) => {
              setWishlist(storedWishlist);
              if (storedWishlist.length > 0) {
                fetchProductsByIds(storedWishlist)
                  .then(setProducts)
                  .catch((err) => setError(err.message));
              }
              setLoading(false);
            });
          }}
        >
          <Text className="text-white">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-4">
        <View className="py-6 border-b border-neutral-200 mb-4">
          <Text className="text-3xl font-bold text-center text-neutral-800">
            Saved Items
          </Text>
          <Text className="text-center text-neutral-500 mt-1">
            {products.length} items in your collection
          </Text>
        </View>

        {products.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <View className="bg-neutral-100 p-8 rounded-full mb-6">
              <Ionicons name="heart-dislike" size={40} color="#6b7280" />
            </View>
            <Text className="text-xl font-medium text-neutral-600 mb-2">
              No Favorites Yet
            </Text>
            <Text className="text-neutral-500 text-center">
              Tap the heart icon on products to add them here
            </Text>
          </View>
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
            renderItem={({ item }) => (
              <View className="bg-white mb-4 rounded-2xl p-4 shadow-sm">
                <View className="flex-row items-center">
                  <Image
                    source={{
                      uri: `https://pikpak-ind.com/public/${item.original_image}`,
                    }}
                    className="w-20 h-20 rounded-xl mr-4"
                    resizeMode="contain"
                    onError={() =>
                      console.log(`Failed to load image for product ${item.id}`)
                    }
                  />
                  <View className="flex-1 mr-4">
                    <Text
                      className="text-lg font-semibold text-neutral-800 mb-1"
                      numberOfLines={1}
                    >
                      {he.decode(item.name)}
                    </Text>
                    <Text className="text-sm text-neutral-500 mb-2">
                      SKU: {item.sku}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      toggleWishlistItem(item.id, wishlist).then(setWishlist)
                    }
                  >
                    <Ionicons name="trash" size={24} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListFooterComponent={
              <View className="bg-white p-6 rounded-2xl shadow-sm mt-4">
                <Text className="text-xl font-bold text-neutral-800 mb-4">
                  Inquiry Form
                </Text>
                <TextInput
                  className="bg-neutral-100 rounded-lg p-4 mb-4"
                  placeholder="Your Name"
                  value={inquiryData.name}
                  onChangeText={(text) =>
                    setInquiryData({ ...inquiryData, name: text })
                  }
                />
                <TextInput
                  className="bg-neutral-100 rounded-lg p-4 mb-4"
                  placeholder="Email Address"
                  keyboardType="email-address"
                  value={inquiryData.email}
                  onChangeText={(text) =>
                    setInquiryData({ ...inquiryData, email: text })
                  }
                />
                <TextInput
                  className="bg-neutral-100 rounded-lg p-4 mb-4"
                  placeholder="Phone Number"
                  keyboardType="phone-pad"
                  value={inquiryData.phone}
                  onChangeText={(text) =>
                    setInquiryData({ ...inquiryData, phone: text })
                  }
                />
                <TextInput
                  className="bg-neutral-100 rounded-lg p-4 h-32 mb-6"
                  placeholder="Your Message"
                  multiline
                  value={inquiryData.message}
                  onChangeText={(text) =>
                    setInquiryData({ ...inquiryData, message: text })
                  }
                />
                <TouchableOpacity
                  className="bg-gray-900 rounded-lg p-4 items-center"
                  onPress={handleSubmitInquiry}
                  disabled={loadingSubmit}
                >
                  {loadingSubmit ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text className="text-white font-semibold text-lg">
                      Submit Inquiry
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default Wishlist;
