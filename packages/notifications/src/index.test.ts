import { describe, expect, it } from "vitest";
import {
  canTransitionNotification,
  isNotificationAllowed,
  isValidNotificationId,
  isValidNotificationRecord,
  isValidNotificationRequest,
  isValidNotificationTemplate
} from "./index.js";
import type {
  NotificationPreference,
  NotificationRecord,
  NotificationRequest,
  NotificationTemplate
} from "./index.js";

const request: NotificationRequest = {
  notificationId: "notification-1",
  idempotencyKey: "key-1",
  recipient: { userId: "parent-1", locale: "en" },
  channel: "in-app",
  category: "content",
  templateId: "new-content",
  values: {},
  createdAt: "2026-12-31T10:00:00.000Z"
};

const preference: NotificationPreference = {
  userId: "parent-1",
  channel: "email",
  category: "content",
  enabled: false
};

const template: NotificationTemplate = {
  templateId: "new-content",
  category: "content",
  locale: "en",
  title: "New content",
  body: "New content is available"
};

const record: NotificationRecord = {
  notificationId: "notification-1",
  userId: "parent-1",
  channel: "in-app",
  category: "content",
  status: "pending",
  createdAt: "2026-12-31T10:00:00.000Z",
  updatedAt: "2026-12-31T10:00:00.000Z"
};

describe("Notifications", () => {
  it("accepts a valid identifier", () => {
    expect(isValidNotificationId("notification-1")).toBe(true);
  });

  it("rejects an empty identifier", () => {
    expect(isValidNotificationId(" ")).toBe(false);
  });

  it("rejects identifiers longer than 128 characters", () => {
    expect(isValidNotificationId("a".repeat(129))).toBe(false);
  });

  it("validates a notification request", () => {
    expect(isValidNotificationRequest(request)).toBe(true);
  });

  it("rejects a missing idempotency key", () => {
    expect(isValidNotificationRequest({
      ...request,
      idempotencyKey: ""
    })).toBe(false);
  });

  it("rejects an invalid creation date", () => {
    expect(isValidNotificationRequest({
      ...request,
      createdAt: "invalid"
    })).toBe(false);
  });

  it("allows notifications when no preference exists", () => {
    expect(isNotificationAllowed(null)).toBe(true);
  });

  it("respects disabled preferences", () => {
    expect(isNotificationAllowed(preference)).toBe(false);
  });

  it("allows enabled preferences", () => {
    expect(isNotificationAllowed({
      ...preference,
      enabled: true
    })).toBe(true);
  });

  it("validates a template", () => {
    expect(isValidNotificationTemplate(template)).toBe(true);
  });

  it("rejects a template without a title", () => {
    expect(isValidNotificationTemplate({
      ...template,
      title: " "
    })).toBe(false);
  });

  it("allows pending notifications to start processing", () => {
    expect(canTransitionNotification("pending", "processing")).toBe(true);
  });

  it("allows successful delivery transitions", () => {
    expect(canTransitionNotification("processing", "sent")).toBe(true);
    expect(canTransitionNotification("sent", "delivered")).toBe(true);
    expect(canTransitionNotification("delivered", "read")).toBe(true);
  });

  it("rejects invalid status transitions", () => {
    expect(canTransitionNotification("pending", "read")).toBe(false);
    expect(canTransitionNotification("read", "pending")).toBe(false);
  });

  it("validates a pending record", () => {
    expect(isValidNotificationRecord(record)).toBe(true);
  });

  it("requires a delivery timestamp", () => {
    expect(isValidNotificationRecord({
      ...record,
      status: "delivered"
    })).toBe(false);
  });

  it("requires a read timestamp", () => {
    expect(isValidNotificationRecord({
      ...record,
      status: "read"
    })).toBe(false);
  });

  it("requires an error code for failed notifications", () => {
    expect(isValidNotificationRecord({
      ...record,
      status: "failed"
    })).toBe(false);
  });

  it("accepts failed notifications with an error code", () => {
    expect(isValidNotificationRecord({
      ...record,
      status: "failed",
      errorCode: "DELIVERY_FAILED"
    })).toBe(true);
  });
});