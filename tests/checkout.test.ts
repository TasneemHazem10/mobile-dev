import test from "node:test";
import assert from "node:assert/strict";
import { calculateOrderSummary, validateCheckout, validateProfile } from "../src/utils/checkout.ts";

test("calculateOrderSummary returns correct totals for discounted cart", () => {
  const result = calculateOrderSummary(
    [
      { price: 200, oldPrice: 300, quantity: 2 },
      { price: 100, quantity: 1 },
    ],
    "express",
  );

  assert.deepEqual(result, {
    subtotal: 700,
    discount: 200,
    deliveryFee: 12,
    totalAmount: 512,
  });
});

test("validateCheckout catches missing address and invalid VISA payment details", () => {
  const errors = validateCheckout({
    address: null,
    selectedPayment: "VISA",
    paymentFormData: {
      cardNumber: "1234",
      expiryDate: "13/20",
      cvv: "12",
      walletNumber: "",
      instaPayId: "",
    },
  });

  assert.equal(errors.address, "Please select a delivery address");
  assert.equal(errors.cardNumber, "Card number must be 16 digits");
  assert.equal(errors.expiryDate, "Month must be between 01 and 12");
  assert.equal(errors.cvv, "CVV must be 3 digits");
});

test("validateProfile rejects invalid input and accepts a valid profile", () => {
  const invalid = validateProfile({ name: "A", email: "bad-email" });
  const valid = validateProfile({ name: "Tasneem Ali", email: "tasneem@example.com" });

  assert.equal(invalid.name, "Name must be at least 2 characters");
  assert.equal(invalid.email, "Enter a valid email address");
  assert.deepEqual(valid, {});
});
