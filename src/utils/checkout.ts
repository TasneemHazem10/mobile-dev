export type PaymentMethod = "VISA" | "Vodafone Cash" | "InstaPay" | "Cash on Delivery";

export type PaymentFormData = {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  walletNumber: string;
  instaPayId: string;
};

export type DeliveryAddress = {
  name: string;
  street: string;
  city: string;
};

export type CartLine = {
  price: number;
  oldPrice?: number;
  quantity: number;
};

export function calculateOrderSummary(
  items: CartLine[],
  deliveryMethod: "standard" | "express",
) {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.oldPrice ?? item.price) * item.quantity,
    0,
  );
  const discount = items.reduce((sum, item) => {
    if (!item.oldPrice) return sum;
    return sum + (item.oldPrice - item.price) * item.quantity;
  }, 0);
  const deliveryFee = items.length === 0 ? 0 : deliveryMethod === "express" ? 12 : 5;
  const totalAmount = items.length === 0 ? 0 : Math.max(0, subtotal - discount + deliveryFee);
  return { subtotal, discount, deliveryFee, totalAmount };
}

export function validateCheckout(input: {
  address: DeliveryAddress | null;
  selectedPayment: PaymentMethod | null;
  paymentFormData: PaymentFormData;
}) {
  const errors: Record<string, string> = {};
  const { address, selectedPayment, paymentFormData } = input;

  if (!address) {
    errors.address = "Please select a delivery address";
  }

  if (!selectedPayment) {
    errors.paymentMethod = "Please select a payment method";
  } else if (selectedPayment === "VISA") {
    const rawCard = paymentFormData.cardNumber.replace(/\s/g, "");
    if (!rawCard) {
      errors.cardNumber = "Card number is required";
    } else if (!/^\d{16}$/.test(rawCard)) {
      errors.cardNumber = "Card number must be 16 digits";
    }

    if (!paymentFormData.expiryDate) {
      errors.expiryDate = "Expiry date is required";
    } else {
      const match = /^(\d{2})\/(\d{2})$/.exec(paymentFormData.expiryDate);
      if (!match) {
        errors.expiryDate = "Format must be MM/YY";
      } else {
        const month = parseInt(match[1], 10);
        const year = parseInt(`20${match[2]}`, 10);
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        if (month < 1 || month > 12) {
          errors.expiryDate = "Month must be between 01 and 12";
        } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
          errors.expiryDate = "Card has expired";
        }
      }
    }

    if (!paymentFormData.cvv) {
      errors.cvv = "CVV is required";
    } else if (!/^\d{3}$/.test(paymentFormData.cvv)) {
      errors.cvv = "CVV must be 3 digits";
    }
  } else if (selectedPayment === "Vodafone Cash") {
    if (!paymentFormData.walletNumber) {
      errors.walletNumber = "Wallet number is required";
    } else if (!/^010\d{8}$/.test(paymentFormData.walletNumber)) {
      errors.walletNumber = "Must be an 11-digit Vodafone number (010xxxxxxxx)";
    }
  } else if (selectedPayment === "InstaPay") {
    if (!paymentFormData.instaPayId) {
      errors.instaPayId = "IPA address or mobile number is required";
    } else {
      const isIPA = /.+@instapay$/i.test(paymentFormData.instaPayId);
      const isMobile = /^01[0125]\d{8}$/.test(paymentFormData.instaPayId);
      if (!isIPA && !isMobile) {
        errors.instaPayId = "Enter username@instapay or an 11-digit mobile number";
      }
    }
  }

  return errors;
}

export function validateProfile(input: { name: string; email: string }) {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!email) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}
