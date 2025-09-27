import React, { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  View,
  ActivityIndicator,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

export default function HomeScreen() {
  const [categories, setCategories] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Inquiry Modal States
  const [inquiryModalVisible, setInquiryModalVisible] = useState(false);
  const [imageUri, setImageUri] = useState(null);
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.all([
      axios.get("https://pikpak-ind.com/api/categories"),
      axios.get("https://pikpak-ind.com/api/events"),
    ])
      .then(([categoriesResponse, eventsResponse]) => {
        setCategories(categoriesResponse.data);
        setEvents(eventsResponse.data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error);
        setLoading(false);
      });
  }, []);

  // Camera/Image Picker Function
  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Camera access is required to take photos."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      // Compress image for better performance
      const compressedImage = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      setImageUri(compressedImage.uri);
      setInquiryModalVisible(true);
    }
  };

  // Gallery Picker Function
  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Gallery access is required to select photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      // Compress image for better performance
      const compressedImage = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      setImageUri(compressedImage.uri);
      setInquiryModalVisible(true);
    }
  };

  // Image Source Prompts
  const showImageSourcePrompt = () => {
    Alert.alert(
      "Select Image Source",
      "Would you like to take a photo or upload from gallery?",
      [
        {
          text: "Camera",
          onPress: openCamera,
        },
        {
          text: "Gallery",
          onPress: openGallery,
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  // Quantity Handler
  const updateQuantity = (newQuantity) => {
    if (newQuantity >= 1) {
      setQuantity(newQuantity.toString());
    }
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!imageUri) {
      newErrors.image = "Please select an image";
    }

    if (!productName.trim()) {
      newErrors.productName = "Please enter product name";
    }

    if (!description.trim()) {
      newErrors.description = "Please provide some description";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Inquiry
  const submitInquiry = async () => {
    if (!validateForm()) {
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("product_name", productName);
      formData.append("quantity", quantity);
      formData.append("description", description);

      if (imageUri) {
        const uriParts = imageUri.split(".");
        const fileType = uriParts[uriParts.length - 1];

        formData.append("image", {
          uri: imageUri,
          type: `image/${fileType === "jpg" ? "jpeg" : fileType}`,
          name: `inquiry_${Date.now()}.${fileType}`,
        } as any);
      }

      const response = await axios.post(
        "https://pikpak-ind.com/api/inquiry",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        Alert.alert("Success", "Your inquiry has been submitted successfully!");
        resetForm();
      } else {
        Alert.alert("Error", "Failed to submit inquiry. Please try again.");
      }
    } catch (error) {
      console.error("Inquiry submission error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Reset Form
  const resetForm = () => {
    setImageUri(null);
    setProductName("");
    setQuantity("1");
    setDescription("");
    setErrors({});
    setInquiryModalVisible(false);
  };

  // Animated Button Component (kept for potential future use)
  const AnimatedButton = ({ onPress, iconName, label }) => {
    const scale = useSharedValue(1);

    const tapGesture = Gesture.Tap()
      .onBegin(() => {
        scale.value = withSpring(0.95);
      })
      .onFinalize(() => {
        scale.value = withSpring(1);
      });

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    return (
      <GestureDetector gesture={tapGesture}>
        <Animated.View style={[styles.neumorphicButton, animatedStyle]}>
          <TouchableOpacity onPress={onPress} className="items-center p-4">
            <MaterialIcons name={iconName} size={32} color="#ffffff" />
            <Text className="text-white text-sm mt-2 font-semibold">
              {label}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Text className="text-red-500 text-lg font-medium">
          Error: {error.message}
        </Text>
      </View>
    );
  }

  // Combine data for a single FlatList
  const data = [
    { type: "header", id: "header" },
    { type: "banner", id: "banner" },
    { type: "catalogue", id: "catalogue" },
    { type: "categories_header", id: "categories_header" },
    ...categories.map((item, index) => ({
      type: "category",
      data: item,
      id: `category-${item.id}`,
      index,
    })),
    { type: "events_header", id: "events_header" },
    ...events.map((item) => ({
      type: "event",
      data: item,
      id: `event-${item.id}`,
    })),
  ];

  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaView className="flex-1 bg-gray-50">
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
          renderItem={({ item, index }) => {
            if (item.type === "header") {
              return (
                <View className="flex-row items-center justify-between py-4 px-3 bg-white">
                  <Image
                    source={require("assets/images/pikpak-logo.png")}
                    className="w-40 h-20"
                    resizeMode="contain"
                  />
                  <TouchableOpacity className="bg-sky-400 p-2 rounded-full relative">
                    <MaterialIcons
                      name="notifications"
                      size={24}
                      color="#ffffff"
                    />
                    <View className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border border-white" />
                  </TouchableOpacity>
                </View>
              );
            }
            if (item.type === "banner") {
              return (
                <View className="my-5 px-3">
                  <Image
                    source={require("assets/images/ind-banner.jpg")}
                    className="w-full h-56 rounded-xl"
                    resizeMode="cover"
                  />
                </View>
              );
            }
            if (item.type === "catalogue") {
              return (
                <View className="my-5 px-3">
                  <Card className="bg-sky-400 rounded-xl shadow-2xl px-3 py-4 items-center relative overflow-hidden border-4 border-sky-200">
                    <View className="absolute inset-0 bg-black/10" />
                    <View className="flex-row items-center mb-3 z-10">
                      <MaterialIcons
                        name="campaign"
                        size={28}
                        color="#ffffff"
                        className="mr-2"
                      />
                      <Text className="text-sm font-bold text-white uppercase tracking-wider bg-sky-700 px-3 py-1 rounded-full">
                        New Announcement
                      </Text>
                    </View>
                    <Heading className="text-2xl font-extrabold text-white text-center z-10">
                      Our New Catalogue 2025
                    </Heading>
                    <Text className="text-base font-medium text-white mt-3 text-center z-10 max-w-md">
                      Discover the latest collection! Our 2025 catalogue is now
                      uploaded and ready to explore.
                    </Text>
                  </Card>
                </View>
              );
            }
            if (item.type === "categories_header") {
              return (
                <View className="items-center my-5">
                  <Heading className="text-2xl font-bold text-gray-900">
                    Explore Categories
                  </Heading>
                </View>
              );
            }
            if (item.type === "category") {
              if (item.index % 2 === 0) {
                const nextItem =
                  data[index + 1]?.type === "category" ? data[index + 1] : null;
                return (
                  <View className="flex-row justify-between">
                    <View className="flex-1 p-2">
                      <TouchableOpacity
                        onPress={() =>
                          router.push({
                            pathname: "/categories",
                            params: { id: item.data.id, name: item.data.name },
                          })
                        }
                      >
                        <Card className="bg-white rounded-xl shadow-md p-1">
                          <View className="w-full h-48 overflow-hidden rounded-xl">
                            <Image
                              source={{
                                uri: `https://pikpak-ind.com/public/${item.data.image}`,
                              }}
                              className="w-full h-full"
                              resizeMode="cover"
                            />
                          </View>
                          <Heading className="mt-3 text-lg font-semibold text-gray-900 text-center">
                            {item.data.name}
                          </Heading>
                        </Card>
                      </TouchableOpacity>
                    </View>
                    {nextItem && (
                      <View className="flex-1 p-2">
                        <TouchableOpacity
                          onPress={() =>
                            router.push({
                              pathname: "/categories",
                              params: {
                                id: nextItem.data.id,
                                name: nextItem.data.name,
                              },
                            })
                          }
                        >
                          <Card className="bg-white rounded-xl shadow-md p-1">
                            <View className="w-full h-48 overflow-hidden rounded-xl">
                              <Image
                                source={{
                                  uri: `https://pikpak-ind.com/public/${nextItem.data.image}`,
                                }}
                                className="w-full h-full"
                                resizeMode="cover"
                              />
                            </View>
                            <Heading className="mt-3 text-lg font-semibold text-gray-900 text-center">
                              {nextItem.data.name}
                            </Heading>
                          </Card>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              }
              return null;
            }
            if (item.type === "events_header") {
              return (
                <View className="items-center my-5">
                  <Heading className="text-2xl font-bold text-gray-900">
                    Events
                  </Heading>
                </View>
              );
            }
            if (item.type === "event") {
              return (
                <View className="p-2">
                  <Card className="bg-white rounded-xl shadow-md p-4">
                    <View className="w-full h-48 overflow-hidden rounded-xl">
                      <Image
                        source={{
                          uri: `https://pikpak-ind.com/public/${item.data.image}`,
                        }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    </View>
                    <Heading className="mt-3 text-lg font-semibold text-gray-900 text-center">
                      {item.data.event_title}
                    </Heading>
                  </Card>
                </View>
              );
            }
            return null;
          }}
        />

        {/* Floating Action Button for Camera */}
        <TouchableOpacity
          onPress={showImageSourcePrompt}
          className="absolute bottom-6 right-6 bg-sky-500 p-4 rounded-full shadow-lg"
        >
          <MaterialIcons name="camera-alt" size={28} color="#ffffff" />
        </TouchableOpacity>

        {/* Inquiry Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={inquiryModalVisible}
          onRequestClose={resetForm}
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View className="flex-1 justify-center items-center bg-black/50 p-4">
              <View className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                {/* Header */}
                <View className="p-5 border-b border-gray-200 rounded-t-2xl bg-sky-400">
                  <View className="flex-row justify-between items-center">
                    <Heading className="text-white text-lg">
                      Product Inquiry
                    </Heading>
                    <TouchableOpacity onPress={resetForm}>
                      <MaterialIcons name="close" size={24} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Content */}
                <ScrollView className="max-h-[70vh]">
                  <View className="p-5">
                    {/* Image Preview */}
                    {imageUri ? (
                      <View className="mb-4">
                        <Text className="text-gray-700 font-medium mb-2">
                          Selected Image:
                        </Text>
                        <Image
                          source={{ uri: imageUri }}
                          className="w-full h-48 rounded-xl"
                          resizeMode="cover"
                        />
                      </View>
                    ) : (
                      <View className="mb-4 bg-gray-100 rounded-xl p-4 items-center">
                        <MaterialIcons name="image" size={48} color="#9CA3AF" />
                        <Text className="text-gray-500 mt-2">
                          No image selected
                        </Text>
                      </View>
                    )}

                    {/* Product Name */}
                    <View className="mb-4">
                      <Text className="text-gray-700 font-medium mb-2">
                        Product Name *
                      </Text>
                      <TextInput
                        value={productName}
                        onChangeText={setProductName}
                        placeholder="Enter product name or description"
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        autoCapitalize="words"
                      />
                      {errors.productName && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.productName}
                        </Text>
                      )}
                    </View>

                    {/* Quantity */}
                    <View className="mb-4">
                      <Text className="text-gray-700 font-medium mb-2">
                        Quantity *
                      </Text>
                      <View className="flex-row items-center border border-gray-300 rounded-lg p-3">
                        <TouchableOpacity
                          onPress={() => updateQuantity(parseInt(quantity) - 1)}
                          className="bg-gray-200 p-2 rounded-lg"
                          disabled={parseInt(quantity) <= 1}
                        >
                          <MaterialIcons
                            name="remove"
                            size={20}
                            color="#6B7280"
                          />
                        </TouchableOpacity>
                        <TextInput
                          value={quantity}
                          onChangeText={(text) =>
                            setQuantity(text.replace(/[^0-9]/g, ""))
                          }
                          className="flex-1 text-center text-lg font-semibold mx-3"
                          keyboardType="numeric"
                        />
                        <TouchableOpacity
                          onPress={() => updateQuantity(parseInt(quantity) + 1)}
                          className="bg-gray-200 p-2 rounded-lg"
                        >
                          <MaterialIcons name="add" size={20} color="#6B7280" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Description */}
                    <View className="mb-6">
                      <Text className="text-gray-700 font-medium mb-2">
                        Description *
                      </Text>
                      <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Tell us more about the product..."
                        multiline
                        numberOfLines={4}
                        className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                        textAlignVertical="top"
                      />
                      {errors.description && (
                        <Text className="text-red-500 text-sm mt-1">
                          {errors.description}
                        </Text>
                      )}
                    </View>
                  </View>
                </ScrollView>

                {/* Footer */}
                <View className="p-5 bg-gray-50 rounded-b-2xl border-t border-gray-200">
                  <TouchableOpacity
                    onPress={submitInquiry}
                    disabled={uploading}
                    className={`w-full rounded-lg py-4 items-center ${
                      uploading ? "bg-gray-400" : "bg-sky-400"
                    }`}
                  >
                    {uploading ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <Text className="text-white font-bold text-lg">
                        {uploading ? "Submitting..." : "Submit Inquiry"}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  neumorphicButton: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 9999,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});
