import { describe, expect, it } from "vitest";
import {
  canTransitionSubscriptionStatus,
  isSubscriptionRenewalDue,
  isValidCreateSubscriptionRequest,
  isValidSubscriptionPeriod,
  isValidSubscriptionPlan,
  isValidSubscriptionRecord,
  shouldCancelAtPeriodEnd,
  type CreateSubscriptionRequest,
  type SubscriptionPlan,
  type SubscriptionRecord
} from "./index.js";

const plan: SubscriptionPlan = {
  planId: "premium-monthly",
  name: "Premium Monthly",
  interval: "monthly",
  price: {
    amountMinor: 4990,
    currency: "ILS"
  },
  isAvailable: true
};

const request: CreateSubscriptionRequest = {
  subscriptionId: "subscription-001",
  customerId: "customer-001",
  planId: "premium-monthly",
  startAt: new Date("2026-01-01T00:00:00Z")
};

const record: SubscriptionRecord = {
  subscriptionId: "subscription-001",
  customerId: "customer-001",
  planId: "premium-monthly",
  status: "active",
  currentPeriodStart: new Date("2026-01-01T00:00:00Z"),
  currentPeriodEnd: new Date("2026-02-01T00:00:00Z"),
  cancelAtPeriodEnd: false,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z")
};

describe("Subscriptions contracts", () => {
  it("accepts a valid monthly plan", () => {
    expect(isValidSubscriptionPlan(plan)).toBe(true);
  });

  it("accepts a valid yearly plan", () => {
    expect(
      isValidSubscriptionPlan({
        ...plan,
        interval: "yearly"
      })
    ).toBe(true);
  });

  it("rejects a plan with an empty ID", () => {
    expect(
      isValidSubscriptionPlan({
        ...plan,
        planId: " "
      })
    ).toBe(false);
  });

  it("rejects a plan with an empty name", () => {
    expect(
      isValidSubscriptionPlan({
        ...plan,
        name: " "
      })
    ).toBe(false);
  });

  it("rejects a plan with a zero price", () => {
    expect(
      isValidSubscriptionPlan({
        ...plan,
        price: { ...plan.price, amountMinor: 0 }
      })
    ).toBe(false);
  });

  it("accepts a valid subscription request", () => {
    expect(isValidCreateSubscriptionRequest(request)).toBe(true);
  });

  it("rejects a request without a customer ID", () => {
    expect(
      isValidCreateSubscriptionRequest({
        ...request,
        customerId: " "
      })
    ).toBe(false);
  });

  it("rejects an invalid start date", () => {
    expect(
      isValidCreateSubscriptionRequest({
        ...request,
        startAt: new Date(Number.NaN)
      })
    ).toBe(false);
  });

  it("accepts a valid subscription period", () => {
    expect(
      isValidSubscriptionPeriod(
        new Date("2026-01-01"),
        new Date("2026-02-01")
      )
    ).toBe(true);
  });

  it("rejects a period ending before it starts", () => {
    expect(
      isValidSubscriptionPeriod(
        new Date("2026-02-01"),
        new Date("2026-01-01")
      )
    ).toBe(false);
  });

  it("rejects a period with identical start and end", () => {
    const date = new Date("2026-01-01");
    expect(isValidSubscriptionPeriod(date, date)).toBe(false);
  });

  it("accepts a valid subscription record", () => {
    expect(isValidSubscriptionRecord(record)).toBe(true);
  });

  it("allows pending subscriptions to become active", () => {
    expect(
      canTransitionSubscriptionStatus("pending", "active")
    ).toBe(true);
  });

  it("allows active subscriptions to become past due", () => {
    expect(
      canTransitionSubscriptionStatus("active", "past_due")
    ).toBe(true);
  });

  it("allows past due subscriptions to become active", () => {
    expect(
      canTransitionSubscriptionStatus("past_due", "active")
    ).toBe(true);
  });

  it("does not allow expired subscriptions to become active", () => {
    expect(
      canTransitionSubscriptionStatus("expired", "active")
    ).toBe(false);
  });

  it("detects when an active subscription is due for renewal", () => {
    expect(
      isSubscriptionRenewalDue(
        record,
        new Date("2026-02-01T00:00:00Z")
      )
    ).toBe(true);
  });

  it("does not renew before the period ends", () => {
    expect(
      isSubscriptionRenewalDue(
        record,
        new Date("2026-01-31T23:59:59Z")
      )
    ).toBe(false);
  });

  it("does not renew a subscription scheduled for cancellation", () => {
    expect(
      isSubscriptionRenewalDue(
        { ...record, cancelAtPeriodEnd: true },
        new Date("2026-03-01T00:00:00Z")
      )
    ).toBe(false);
  });

  it("does not renew a cancelled subscription", () => {
    expect(
      isSubscriptionRenewalDue(
        { ...record, status: "cancelled" },
        new Date("2026-03-01T00:00:00Z")
      )
    ).toBe(false);
  });

  it("identifies an active subscription scheduled for cancellation", () => {
    expect(
      shouldCancelAtPeriodEnd({
        ...record,
        cancelAtPeriodEnd: true
      })
    ).toBe(true);
  });

  it("does not schedule cancellation for an expired subscription", () => {
    expect(
      shouldCancelAtPeriodEnd({
        ...record,
        status: "expired",
        cancelAtPeriodEnd: true
      })
    ).toBe(false);
  });
});