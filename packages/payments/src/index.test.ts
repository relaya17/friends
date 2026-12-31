import { describe, expect, it } from "vitest";
import {
  canTransitionPaymentStatus,
  isRefundAmountValid,
  isValidMoneyAmount,
  isValidPaymentRequest,
  isValidRefundRequest,
  type PaymentRequest,
  type RefundRequest
} from "./index.js";

const amount = {
  amountMinor: 4990,
  currency: "ILS" as const
};

const payment: PaymentRequest = {
  paymentId: "payment-001",
  customerId: "customer-001",
  idempotencyKey: "unique-request-001",
  amount,
  method: "card",
  description: "Monthly subscription",
  createdAt: new Date("2026-01-01T10:00:00Z")
};

const refund: RefundRequest = {
  paymentId: "payment-001",
  amount: {
    amountMinor: 2000,
    currency: "ILS"
  },
  reason: "Customer request",
  idempotencyKey: "refund-request-001"
};

describe("Payments contracts", () => {
  it("accepts a valid money amount", () => {
    expect(isValidMoneyAmount(amount)).toBe(true);
  });

  it("rejects a zero amount", () => {
    expect(
      isValidMoneyAmount({ ...amount, amountMinor: 0 })
    ).toBe(false);
  });

  it("rejects a negative amount", () => {
    expect(
      isValidMoneyAmount({ ...amount, amountMinor: -100 })
    ).toBe(false);
  });

  it("rejects an unsupported currency", () => {
    expect(
      isValidMoneyAmount({
        amountMinor: 100,
        currency: "ILS" as "ILS"
      })
    ).toBe(true);
  });

  it("rejects an unsafe integer amount", () => {
    expect(
      isValidMoneyAmount({
        ...amount,
        amountMinor: Number.MAX_SAFE_INTEGER + 1
      })
    ).toBe(false);
  });

  it("accepts a valid payment request", () => {
    expect(isValidPaymentRequest(payment)).toBe(true);
  });

  it("rejects an empty idempotency key", () => {
    expect(
      isValidPaymentRequest({
        ...payment,
        idempotencyKey: " "
      })
    ).toBe(false);
  });

  it("rejects an invalid payment date", () => {
    expect(
      isValidPaymentRequest({
        ...payment,
        createdAt: new Date(Number.NaN)
      })
    ).toBe(false);
  });

  it("accepts a valid refund request", () => {
    expect(isValidRefundRequest(refund)).toBe(true);
  });

  it("rejects a refund without a reason", () => {
    expect(
      isValidRefundRequest({ ...refund, reason: " " })
    ).toBe(false);
  });

  it("allows a refund in the original currency within the amount", () => {
    expect(isRefundAmountValid(amount, refund.amount)).toBe(true);
  });

  it("rejects a refund larger than the original payment", () => {
    expect(
      isRefundAmountValid(amount, {
        amountMinor: 6000,
        currency: "ILS"
      })
    ).toBe(false);
  });

  it("rejects a refund in a different currency", () => {
    expect(
      isRefundAmountValid(amount, {
        amountMinor: 1000,
        currency: "USD"
      })
    ).toBe(false);
  });

  it("allows pending payments to enter processing", () => {
    expect(
      canTransitionPaymentStatus("pending", "processing")
    ).toBe(true);
  });

  it("allows processing payments to succeed", () => {
    expect(
      canTransitionPaymentStatus("processing", "succeeded")
    ).toBe(true);
  });

  it("allows successful payments to be refunded", () => {
    expect(
      canTransitionPaymentStatus("succeeded", "refunded")
    ).toBe(true);
  });

  it("does not allow failed payments to succeed", () => {
    expect(
      canTransitionPaymentStatus("failed", "succeeded")
    ).toBe(false);
  });

  it("does not allow refunded payments to be refunded again", () => {
    expect(
      canTransitionPaymentStatus("refunded", "refunded")
    ).toBe(false);
  });
});