export type NotificationChannel = "in-app" | "email" | "push";

export type NotificationCategory =
  | "account"
  | "subscription"
  | "content"
  | "child-activity"
  | "security"
  | "system";

export type NotificationStatus =
  | "pending"
  | "processing"
  | "sent"
  | "delivered"
  | "read"
  | "failed"
  | "cancelled";

export interface NotificationRecipient {
  readonly userId: string;
  readonly locale: string;
}

export interface NotificationPreference {
  readonly userId: string;
  readonly channel: NotificationChannel;
  readonly category: NotificationCategory;
  readonly enabled: boolean;
}

export interface NotificationTemplate {
  readonly templateId: string;
  readonly category: NotificationCategory;
  readonly locale: string;
  readonly title: string;
  readonly body: string;
}

export interface NotificationRequest {
  readonly notificationId: string;
  readonly idempotencyKey: string;
  readonly recipient: NotificationRecipient;
  readonly channel: NotificationChannel;
  readonly category: NotificationCategory;
  readonly templateId: string;
  readonly values: Readonly<Record<string, string | number>>;
  readonly createdAt: string;
}

export interface NotificationRecord {
  readonly notificationId: string;
  readonly userId: string;
  readonly channel: NotificationChannel;
  readonly category: NotificationCategory;
  readonly status: NotificationStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly deliveredAt?: string;
  readonly readAt?: string;
  readonly errorCode?: string;
}

export interface NotificationRepository {
  findById(notificationId: string): Promise<NotificationRecord | null>;
  findByIdempotencyKey(key: string): Promise<NotificationRecord | null>;
  create(request: NotificationRequest): Promise<NotificationRecord>;
  update(record: NotificationRecord): Promise<void>;
}

export interface NotificationPreferenceRepository {
  find(
    userId: string,
    channel: NotificationChannel,
    category: NotificationCategory
  ): Promise<NotificationPreference | null>;
}

export interface NotificationTemplateRepository {
  find(
    templateId: string,
    locale: string
  ): Promise<NotificationTemplate | null>;
}

export function isValidNotificationId(value: string): boolean {
  return value.trim().length > 0 && value.length <= 128;
}

export function isValidNotificationRequest(
  request: NotificationRequest
): boolean {
  return (
    isValidNotificationId(request.notificationId) &&
    isValidNotificationId(request.idempotencyKey) &&
    isValidNotificationId(request.recipient.userId) &&
    isValidNotificationId(request.templateId) &&
    request.recipient.locale.trim().length > 0 &&
    Number.isFinite(Date.parse(request.createdAt))
  );
}

export function isNotificationAllowed(
  preference: NotificationPreference | null
): boolean {
  return preference === null || preference.enabled;
}

export function canTransitionNotification(
  current: NotificationStatus,
  next: NotificationStatus
): boolean {
  const transitions: Readonly<
    Record<NotificationStatus, readonly NotificationStatus[]>
  > = {
    pending: ["processing", "cancelled"],
    processing: ["sent", "failed", "cancelled"],
    sent: ["delivered", "failed"],
    delivered: ["read"],
    read: [],
    failed: ["pending"],
    cancelled: []
  };

  return transitions[current].includes(next);
}

export function isValidNotificationRecord(
  record: NotificationRecord
): boolean {
  if (
    !isValidNotificationId(record.notificationId) ||
    !isValidNotificationId(record.userId) ||
    !Number.isFinite(Date.parse(record.createdAt)) ||
    !Number.isFinite(Date.parse(record.updatedAt))
  ) {
    return false;
  }

  if (
    record.deliveredAt !== undefined &&
    !Number.isFinite(Date.parse(record.deliveredAt))
  ) {
    return false;
  }

  if (
    record.readAt !== undefined &&
    !Number.isFinite(Date.parse(record.readAt))
  ) {
    return false;
  }

  if (record.status === "delivered" && record.deliveredAt === undefined) {
    return false;
  }

  if (record.status === "read" && record.readAt === undefined) {
    return false;
  }

  if (
    record.status === "failed" &&
    (record.errorCode === undefined || record.errorCode.trim().length === 0)
  ) {
    return false;
  }

  return true;
}

export function isValidNotificationTemplate(
  template: NotificationTemplate
): boolean {
  return (
    isValidNotificationId(template.templateId) &&
    template.locale.trim().length > 0 &&
    template.title.trim().length > 0 &&
    template.body.trim().length > 0
  );
}