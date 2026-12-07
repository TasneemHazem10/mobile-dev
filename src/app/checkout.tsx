import BackButton from "@/components/BackButton";
import AddressCard, {
  DeliveryAddress,
} from "@/components/checkout/AddressCard";
import CheckoutBottomBar from "@/components/checkout/CheckoutBottomBar";
import DeliveryMethodSelector, {
  DeliveryMethod,
} from "@/components/checkout/DeliveryMethodSelector";
import PaymentMethodAccordion, {
  PaymentFormData,
  PaymentMethod,
} from "@/components/checkout/PaymentMethodAccordion";
import { useProducts } from "../context/products";
import { calculateOrderSummary, validateCheckout } from "../utils/checkout";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { scale } from "react-native-size-matters";

export default function CheckoutScreen() {
  const { products, cart, placeOrder } = useProducts();

  const params = useLocalSearchParams<{ street?: string; city?: string }>();
  const address: DeliveryAddress | null = params.street
    ? { name: "Selected Location", street: params.street, city: params.city || "" }
    : null;

  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("standard");
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(
    null,
  );

  const [paymentFormData, setPaymentFormData] = useState<PaymentFormData>({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    walletNumber: "",
    instaPayId: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const cartItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean) as any[];

  const isCartEmpty = cartItems.length === 0;
  const { totalAmount } = calculateOrderSummary(cartItems, deliveryMethod);

  const handleSelectPayment = (method: PaymentMethod) => {
    setSelectedPayment(method);
    setPaymentFormData({
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      walletNumber: "",
      instaPayId: "",
    });
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated.cardNumber;
      delete updated.expiryDate;
      delete updated.cvv;
      delete updated.walletNumber;
      delete updated.instaPayId;
      delete updated.paymentMethod;
      return updated;
    });
  };

  const handleFormChange = (fields: Partial<PaymentFormData>) => {
    setPaymentFormData((prev) => ({ ...prev, ...fields }));
    const fieldNames = Object.keys(fields);
    if (fieldNames.length > 0) {
      setErrors((prev) => {
        const updated = { ...prev };
        fieldNames.forEach((key) => delete updated[key]);
        return updated;
      });
    }
  };

  const handleSelectAddress = () => {
    router.push("/select-address" as any);
  };

  const handlePlaceOrder = () => {
    if (isPlacingOrder) return;
    if (isCartEmpty) {
      Alert.alert("Cart is empty", "Add items to your cart before placing an order.");
      return;
    }

    const nextErrors = validateCheckout({
      address,
      selectedPayment,
      paymentFormData,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      Alert.alert("Check your details", "Please fix the highlighted fields before placing your order.");
      return;
    }

    try {
      setIsPlacingOrder(true);
      const order = placeOrder({
        items: cartItems.map((item) => ({ name: item.name, quantity: item.quantity })),
        total: `$${totalAmount.toFixed(2)}`,
        address: `${address!.street}${address!.city ? `, ${address!.city}` : ""}`,
        paymentMethod: selectedPayment!,
      });
      if (!order) {
        setIsPlacingOrder(false);
        return;
      }
      router.replace("/order-success");
    } catch {
      setIsPlacingOrder(false);
      Alert.alert("Order failed", "Something went wrong while placing your order. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.title}>Checkout</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <AddressCard
            address={address}
            onSelectAddress={handleSelectAddress}
            error={address ? undefined : errors.address}
          />

          <DeliveryMethodSelector
            selectedMethod={deliveryMethod}
            onSelectMethod={setDeliveryMethod}
          />

          <PaymentMethodAccordion
            selectedPayment={selectedPayment}
            onSelectPayment={handleSelectPayment}
            formData={paymentFormData}
            onChangeFormData={handleFormChange}
            errors={errors}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <CheckoutBottomBar
        totalAmount={totalAmount}
        disabled={isCartEmpty || isPlacingOrder}
        onPlaceOrder={handlePlaceOrder}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: scale(10),
    marginHorizontal: scale(10),
    paddingTop: scale(25),
  },
  title: {
    fontSize: scale(23),
    fontWeight: "bold",
    paddingHorizontal: scale(5),
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  scrollContent: {
    paddingTop: scale(10),
    paddingBottom: scale(20),
  },
});
