import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const ContactUs = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (!name || !email || !message) {
        Alert.alert("Error", "Please fill in all fields.");
        setLoading(false);
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        Alert.alert("Error", "Please enter a valid email address.");
        setLoading(false);
        return;
      }

      const payload = {
        name: name,
        email: email,
        message: message,
      };

      const response = await axios.post(
        "https://pikpak-ind.com/api/contact",
        payload
      );

      if (response.data.success) {
        Alert.alert("Success", "Your message has been sent!");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        Alert.alert("Error", "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      Alert.alert("Error", "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-4">
        {/* Header Section */}
        <View className="mb-8">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Contact Us
          </Text>
          <Text className="text-gray-600 text-base">
            Have questions? We're here to help! Reach out to us through the form
            below or use our contact information.
          </Text>
        </View>

        {/* Contact Form */}
        <View className="bg-white rounded-2xl p-6 shadow-sm mb-8">
          <Text className="text-xl font-semibold text-gray-900 mb-6">
            Send us a message
          </Text>

          <View className="mb-4">
            <Text className="text-gray-700 mb-2">Your Name</Text>
            <TextInput
              className="bg-gray-100 rounded-lg p-4 text-gray-900"
              placeholder="John Doe"
              placeholderTextColor="#6b7280"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View className="mb-4">
            <Text className="text-gray-700 mb-2">Email Address</Text>
            <TextInput
              className="bg-gray-100 rounded-lg p-4 text-gray-900"
              placeholder="john@example.com"
              placeholderTextColor="#6b7280"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View className="mb-6">
            <Text className="text-gray-700 mb-2">Message</Text>
            <TextInput
              className="bg-gray-100 rounded-lg p-4 h-32 text-gray-900"
              placeholder="Type your message here..."
              placeholderTextColor="#6b7280"
              multiline
              value={message}
              onChangeText={setMessage}
            />
          </View>

          <TouchableOpacity
            className="bg-gray-900 rounded-lg p-4 items-center"
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-lg">
                Send Message
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Contact Information */}
        <View className="bg-gray-900 rounded-2xl p-6 mb-8">
          <Text className="text-white text-xl font-semibold mb-6">
            Contact Information
          </Text>

          <View className="flex-row items-center mb-4">
            <Ionicons
              name="location"
              size={24}
              color="white"
              className="mr-4"
            />
            <View>
              <Text className="text-white font-medium">Our Factory</Text>
              <Text className="text-gray-300">
                Pakka Peya, Small Industrial Estate,
              </Text>
              <Text className="text-gray-300">
                Defence Road, Sialkot 51310 Pakistan
              </Text>
            </View>
          </View>

          <View className="flex-row items-center mb-4">
            <Ionicons name="call" size={24} color="white" className="mr-4" />
            <View>
              <Text className="text-white font-medium">Phone Number</Text>
              <Text className="text-gray-300">+92 52 3252878</Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <Ionicons name="mail" size={24} color="white" className="mr-4" />
            <View>
              <Text className="text-white font-medium">Email Address</Text>
              <Text className="text-gray-300">sales@pikpak-ind.com</Text>
            </View>
          </View>
        </View>

        {/* Social Media */}
        <View className="flex-row justify-center space-x-6 mb-8">
          <TouchableOpacity
            onPress={() => Linking.openURL("https://facebook.com")}
          >
            <Ionicons name="logo-facebook" size={28} color="#3b5998" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL("https://twitter.com")}
          >
            <Ionicons name="logo-twitter" size={28} color="#1da1f2" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL("https://instagram.com")}
          >
            <Ionicons name="logo-instagram" size={28} color="#e1306c" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Linking.openURL("https://linkedin.com")}
          >
            <Ionicons name="logo-linkedin" size={28} color="#0077b5" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ContactUs;
