import React, { useEffect, useState, useLayoutEffect } from "react";
import { router, useNavigation } from "expo-router";
import {
  View,
  ActivityIndicator,
  FlatList,
  Image,
  TouchableOpacity,
} from "react-native";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { useLocalSearchParams } from "expo-router";
import axios from "axios";
import he from "he";

interface SubCategory {
  id: number;
  name: string;
  image: string;
  parentId: number | null;
  slug: string;
  order: number;
  status: number;
}

const Categories = () => {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const navigation = useNavigation();
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: name ? he.decode(name) : "Categories",
      headerBackTitle: "Back",
      headerTintColor: "#1f2937",
      headerTitleStyle: {
        fontSize: 16,
        fontWeight: "600",
      },
      headerStyle: {
        backgroundColor: "#fff",
      },
      headerShadowVisible: false,
    });
  }, [name, navigation]);

  useEffect(() => {
    const controller = new AbortController();

    if (id) {
      axios
        .get(`https://pikpak-ind.com/api/categories/${id}`, {
          signal: controller.signal,
        })
        .then((response) => {
          // Handle both possible response formats
          const subCategories = response.data.data;
          setSubCategories(subCategories);
          setLoading(false);
        })
        .catch((error) => {
          if (!axios.isCancel(error)) {
            const errorMessage = "No Category Found";
            setError(new Error(errorMessage));
            setLoading(false);
          }
        });
    }

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-gray-500 text-lg">{error.message}</Text>
      </View>
    );
  }

  if (subCategories.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-gray-500 text-lg">No subcategories found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={subCategories}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={{ paddingVertical: 8 }}
        renderItem={({ item }) => (
          <View className="w-1/2 p-2">
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/explore",
                  params: { id: item.id.toString(), name: item.name },
                })
              }
            >
              <View className="bg-gray-100 rounded-2xl items-center p-1">
                <View className="w-full h-48 overflow-hidden">
                  <Image
                    source={
                      item.image
                        ? { uri: `https://pikpak-ind.com/public/${item.image}` }
                        : require("../assets/images/dummy.jpg")
                    }
                    className="w-full h-full rounded-2xl"
                    resizeMode="contain"
                  />
                </View>
                <Heading className="mt-3 text-lg font-semibold text-gray-900 text-center">
                  {he.decode(item.name)}
                </Heading>
              </View>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

export default Categories;
