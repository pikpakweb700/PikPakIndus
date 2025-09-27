// utils/api.ts
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Product {
  id: number;
  name: string;
  original_image: string;
  sku: string;
  category_id: number | null;
  slug?: string;
  long_description?: string;
}

export interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export const API_BASE_URL = "https://pikpak-ind.com/api";

// Fetch products by category ID with pagination and search
export const fetchProductsByCategory = async (
  categoryId: string,
  page: number,
  query: string = "",
  perPage: number = 10
): Promise<{ data: Product[]; pagination: Pagination | null }> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/${categoryId}`, {
      params: { page, query: query || undefined, per_page: perPage },
    });
    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch products"
    );
  }
};

// Fetch products by IDs (for wishlist)
export const fetchProductsByIds = async (ids: number[]): Promise<Product[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`, {
      params: { ids: ids.join(",") },
    });
    return response.data.data || response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch products"
    );
  }
};

// Fetch single product by ID
export const fetchProductById = async (id: number): Promise<Product> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to fetch product");
  }
};

// Wishlist management
export const loadWishlist = async (): Promise<number[]> => {
  const storedWishlist = await AsyncStorage.getItem("wishlist");
  return storedWishlist ? JSON.parse(storedWishlist) : [];
};

export const saveWishlist = async (wishlist: number[]): Promise<void> => {
  await AsyncStorage.setItem("wishlist", JSON.stringify(wishlist));
};

export const toggleWishlistItem = async (
  productId: number,
  currentWishlist: number[]
): Promise<number[]> => {
  const updatedWishlist = currentWishlist.includes(productId)
    ? currentWishlist.filter((id) => id !== productId)
    : [...currentWishlist, productId];
  await saveWishlist(updatedWishlist);
  return updatedWishlist;
};
