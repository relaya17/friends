import type { MoneyAmount } from "@friends/payments";

export type SubscriptionInterval = "monthly" | "yearly";

export type SubscriptionStatus =
  | "pending"
  | "active"
  | "past_due"
  | "cancelled"
  | "expired";

export interface SubscriptionPlan {
  readonly planId: string;
  readonly name: string;
  readonly interval: SubscriptionInterval;
  readonly price: MoneyAmount;
  readonly isAvailable: boolean;
}

export interface CreateSubscriptionRequest {
  readonly subscriptionId: string;
  readonly customerId: string;
  readonly planId: string;
  readonly startAt: Date;
}

export interface SubscriptionRecord {
  readonly subscriptionId: string;
  readonly customerId: string;
  readonly planId: string;
  readonly status: SubscriptionStatus;
  readonly currentPeriodStart: Date;
  readonly currentPeriodEnd: Date;
  readonly cancelAtPeriodEnd: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SubscriptionRepository {
  create(request: CreateSubscriptionRequest): Promise<SubscriptionRecord>;

  findById(subscriptionId: string): Promise<SubscriptionRecord | null>;

  update(record: SubscriptionRecord): Promise<SubscriptionRecord>;
}

export function isValidSubscriptionPlan(
  plan: SubscriptionPlan
): boolean {
  return (
    plan.planId.trim().length > 0 &&
    plan.planId.length <= 128 &&
    plan.name.trim().length > 0 &&
    plan.price.amountMinor > 0 &&
    Number.isSafeInteger(plan.price.amountMinor) &&
    (
      plan.price.currency === "ILS" ||
      plan.price.currency === "USD" ||
      plan.price.currency === "EUR" ||
      plan.price.currency === "GBP"
    )
  );
}

export function isValidCreateSubscriptionRequest(
  request: CreateSubscriptionRequest
): boolean {
  return (
    request.subscriptionId.trim().length > 0 &&
    request.subscriptionId.length <= 128 &&
    request.customerId.trim().length > 0 &&
    request.customerId.length <= 128 &&
    request.planId.trim().length > 0 &&
    request.planId.length <= 128 &&
    !Number.isNaN(request.startAt.getTime())
  );
}

export function isValidSubscriptionPeriod(
  start: Date,
  end: Date
): boolean {
  return (
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(end.getTime()) &&
    end.getTime() > start.getTime()
  );
}

export function isValidSubscriptionRecord(
  record: SubscriptionRecord
): boolean {
  return (
    record.subscriptionId.trim().length > 0 &&
    record.subscriptionId.length <= 128 &&
    record.customerId.trim().length > 0 &&
    record.customerId.length <= 128 &&
    record.planId.trim().length > 0 &&
    record.planId.length <= 128 &&
    isValidSubscriptionPeriod(
      record.currentPeriodStart,
      record.currentPeriodEnd
    ) &&
    !Number.isNaN(record.createdAt.getTime()) &&
    !Number.isNaN(record.updatedAt.getTime())
  );
}

export function canTransitionSubscriptionStatus(
  current: SubscriptionStatus,
  next: SubscriptionStatus
): boolean {
  const transitions: Readonly<
    Record<SubscriptionStatus, readonly SubscriptionStatus[]>
  > = {
    pending: ["active", "cancelled", "expired"],
    active: ["past_due", "cancelled", "expired"],
    past_due: ["active", "cancelled", "expired"],
    cancelled: ["expired"],
    expired: []
  };

  return transitions[current].includes(next);
}

export function isSubscriptionRenewalDue(
  record: SubscriptionRecord,
  now: Date
): boolean {
  return (
    record.status === "active" &&
    !record.cancelAtPeriodEnd &&
    !Number.isNaN(now.getTime()) &&
    now.getTime() >= record.currentPeriodEnd.getTime()
  );
}

export function shouldCancelAtPeriodEnd(
  record: SubscriptionRecord
): boolean {
  return (
    record.status === "active" &&
    record.cancelAtPeriodEnd
  );
}