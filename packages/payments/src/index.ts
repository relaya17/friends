export type PaymentCurrency =
  | "ILS"
  | "USD"
  | "EUR"
  | "GBP";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "refunded";

export type PaymentMethod =
  | "card"
  | "digital-wallet"
  | "provider-managed";

export interface MoneyAmount {
  readonly amountMinor: number;
  readonly currency: PaymentCurrency;
}

export interface PaymentRequest {
  readonly paymentId: string;
  readonly customerId: string;
  readonly idempotencyKey: string;
  readonly amount: MoneyAmount;
  readonly method: PaymentMethod;
  readonly description: string;
  readonly createdAt: Date;
}

export interface PaymentRecord {
  readonly paymentId: string;
  readonly customerId: string;
  readonly amount: MoneyAmount;
  readonly status: PaymentStatus;
  readonly providerReference: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface RefundRequest {
  readonly paymentId: string;
  readonly amount: MoneyAmount;
  readonly reason: string;
  readonly idempotencyKey: string;
}

export interface PaymentProvider {
  createPayment(
    request: PaymentRequest
  ): Promise<PaymentRecord>;

  getPayment(
    paymentId: string
  ): Promise<PaymentRecord | null>;

  refundPayment(
    request: RefundRequest
  ): Promise<PaymentRecord>;
}

export function isValidMoneyAmount(amount: MoneyAmount): boolean {
  return (
    Number.isSafeInteger(amount.amountMinor) &&
    amount.amountMinor > 0 &&
    (
      amount.currency === "ILS" ||
      amount.currency === "USD" ||
      amount.currency === "EUR" ||
      amount.currency === "GBP"
    )
  );
}

export function isValidPaymentRequest(
  request: PaymentRequest
): boolean {
  return (
    request.paymentId.trim().length > 0 &&
    request.paymentId.length <= 128 &&
    request.customerId.trim().length > 0 &&
    request.customerId.length <= 128 &&
    request.idempotencyKey.trim().length > 0 &&
    request.idempotencyKey.length <= 128 &&
    isValidMoneyAmount(request.amount) &&
    request.description.trim().length > 0 &&
    !Number.isNaN(request.createdAt.getTime())
  );
}

export function isValidRefundRequest(
  request: RefundRequest
): boolean {
  return (
    request.paymentId.trim().length > 0 &&
    request.paymentId.length <= 128 &&
    isValidMoneyAmount(request.amount) &&
    request.reason.trim().length > 0 &&
    request.idempotencyKey.trim().length > 0 &&
    request.idempotencyKey.length <= 128
  );
}

export function canTransitionPaymentStatus(
  current: PaymentStatus,
  next: PaymentStatus
): boolean {
  const transitions: Readonly<
    Record<PaymentStatus, readonly PaymentStatus[]>
  > = {
    pending: ["processing", "cancelled", "failed"],
    processing: ["succeeded", "failed", "cancelled"],
    succeeded: ["refunded"],
    failed: [],
    cancelled: [],
    refunded: []
  };

  return transitions[current].includes(next);
}

export function isRefundAmountValid(
  original: MoneyAmount,
  refund: MoneyAmount
): boolean {
  return (
    original.currency === refund.currency &&
    isValidMoneyAmount(refund) &&
    refund.amountMinor <= original.amountMinor
  );
}