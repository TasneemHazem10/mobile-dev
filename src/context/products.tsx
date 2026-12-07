import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Alert } from "react-native";
import { products as PRODUCTS, type Product } from "../data/products";

export type CartItem = { id: string; quantity: number };

export type OrderStatus = "Delivered" | "Processing" | "Cancelled";

export type Order = {
  id: string;
  date: string;
  status: OrderStatus;
  items: { name: string; quantity: number }[];
  total: string;
  address: string;
  paymentMethod: string;
};

export type UserProfile = {
  name: string;
  email: string;
};

type ProductsValue = {
  products: Product[];
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (id: string) => void;
  cart: CartItem[];
  isInCart: (id: string) => boolean;
  addToCart: (id: string) => void;
  incrementQuantity: (id: string) => void;
  decrementQuantity: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: (order: Omit<Order, "id" | "date" | "status">) => Order | null;
  profile: UserProfile;
  updateProfile: (profile: UserProfile) => Promise<boolean>;
  isReady: boolean;
};

const STORAGE_KEYS = {
  cart: "@app/cart",
  wishlist: "@app/wishlist",
  orders: "@app/orders",
  profile: "@app/profile",
} as const;

const DEFAULT_PROFILE: UserProfile = {
  name: "Tasneem",
  email: "tasneem@gmail.com",
};

const SEED_ORDERS: Order[] = [
  {
    id: "333",
    date: "Oct 27, 2026",
    status: "Delivered",
    items: [
      { name: "T-shirt", quantity: 1 },
      { name: "Orbit Bluetooth Speaker", quantity: 1 },
    ],
    total: "350 EGP",
    address: "Cairo, Obour, Egypt",
    paymentMethod: "VISA",
  },
  {
    id: "535",
    date: "Oct 26, 2026",
    status: "Processing",
    items: [{ name: "Black Skirt", quantity: 1 }],
    total: "200 EGP",
    address: "Cairo, Obour, Egypt",
    paymentMethod: "Cash on Delivery",
  },
  {
    id: "552",
    date: "Oct 23, 2026",
    status: "Delivered",
    items: [{ name: "White Skirt", quantity: 1 }],
    total: "400 EGP",
    address: "Giza, Egypt",
    paymentMethod: "InstaPay",
  },
  {
    id: "889",
    date: "Oct 22, 2026",
    status: "Cancelled",
    items: [{ name: "Pink Dress", quantity: 1 }],
    total: "1699 EGP",
    address: "Madinaty, Egypt",
    paymentMethod: "Vodafone Cash",
  },
  {
    id: "529",
    date: "Oct 20, 2026",
    status: "Cancelled",
    items: [{ name: "Black Dress", quantity: 1 }],
    total: "1500 EGP",
    address: "Alexandria, Egypt",
    paymentMethod: "VISA",
  },
  {
    id: "520",
    date: "Sep 26, 2026",
    status: "Cancelled",
    items: [{ name: "Black Dress", quantity: 1 }],
    total: "1500 EGP",
    address: "Alexandria, Egypt",
    paymentMethod: "VISA",
  },
];

const ProductsContext = createContext<ProductsValue | null>(null);

async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value == null) return fallback;
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

async function saveJSON(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw error;
  }
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products] = useState<Product[]>(PRODUCTS);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [savedCart, savedWishlist, savedOrders, savedProfile] = await Promise.all([
          loadJSON<CartItem[] | null>(STORAGE_KEYS.cart, null),
          loadJSON<string[] | null>(STORAGE_KEYS.wishlist, null),
          loadJSON<Order[] | null>(STORAGE_KEYS.orders, null),
          loadJSON<UserProfile | null>(STORAGE_KEYS.profile, null),
        ]);
        if (!mounted) return;
        if (savedCart) setCart(savedCart);
        if (savedWishlist) setWishlist(savedWishlist);
        if (savedOrders) setOrders(savedOrders);
        if (savedProfile) setProfile(savedProfile);
      } catch {
        if (mounted) {
          Alert.alert("Storage error", "Could not load saved data. Default data will be used.");
        }
      } finally {
        if (mounted) setIsReady(true);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    saveJSON(STORAGE_KEYS.cart, cart).catch(() => {
      Alert.alert("Storage error", "Could not save your cart.");
    });
  }, [cart, isReady]);

  useEffect(() => {
    if (!isReady) return;
    saveJSON(STORAGE_KEYS.wishlist, wishlist).catch(() => {
      Alert.alert("Storage error", "Could not save your wishlist.");
    });
  }, [wishlist, isReady]);

  useEffect(() => {
    if (!isReady) return;
    saveJSON(STORAGE_KEYS.orders, orders).catch(() => {
      Alert.alert("Storage error", "Could not save your orders.");
    });
  }, [orders, isReady]);

  useEffect(() => {
    if (!isReady) return;
    saveJSON(STORAGE_KEYS.profile, profile).catch(() => {
      Alert.alert("Storage error", "Could not save your profile.");
    });
  }, [profile, isReady]);

  const addToCart = (id: string) => {
    setCart((prev) =>
      prev.some((item) => item.id === id)
        ? prev.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...prev, { id, quantity: 1 }],
    );
  };
  const incrementQuantity = (id: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };
  const decrementQuantity = (id: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };
  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };
  const clearCart = () => {
    setCart([]);
  };

  const placeOrder = (input: Omit<Order, "id" | "date" | "status">) => {
    try {
      const order: Order = {
        ...input,
        id: String(Date.now()).slice(-6),
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        status: "Processing",
      };
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    } catch {
      Alert.alert("Order error", "Could not place your order. Please try again.");
      return null;
    }
  };

  const updateProfile = async (nextProfile: UserProfile) => {
    const normalized = { name: nextProfile.name.trim(), email: nextProfile.email.trim() };
    try {
      setProfile(normalized);
      await saveJSON(STORAGE_KEYS.profile, normalized);
      return true;
    } catch {
      Alert.alert("Storage error", "Could not save your profile changes.");
      return false;
    }
  };

  const value: ProductsValue = {
    products,
    isWishlisted: (id) => wishlist.includes(id),
    toggleWishlist: (id) =>
      setWishlist((w) =>
        w.includes(id) ? w.filter((x) => x !== id) : [...w, id],
      ),
    cart,
    isInCart: (id) => cart.some((item) => item.id === id),
    addToCart,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
    orders,
    placeOrder,
    profile,
    updateProfile,
    isReady,
  };

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const value = useContext(ProductsContext);
  if (!value)
    throw new Error("useProducts() must be used inside <ProductsProvider>");
  return value;
}

export default ProductsProvider;
