import type { MoneyAmount } from "@friends/payments";

export type InvoiceStatus =
  | "draft"
  | "issued"
  | "partially-paid"
  | "paid"
  | "overdue"
  | "void"
  | "refunded";

export interface InvoiceLineItem {
  readonly description: string;
  readonly quantity: number;
  readonly unitAmount: MoneyAmount;
}

export interface Invoice {
  readonly invoiceId: string;
  readonly customerId: string;
  readonly subscriptionId?: string;
  readonly status: InvoiceStatus;
  readonly lineItems: readonly InvoiceLineItem[];
  readonly subtotal: MoneyAmount;
  readonly total: MoneyAmount;
  readonly amountPaid: MoneyAmount;
  readonly issuedAt: string | null;
  readonly dueAt: string | null;
  readonly paidAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreditNote {
  readonly creditNoteId: string;
  readonly invoiceId: string;
  readonly customerId: string;
  readonly amount: MoneyAmount;
  readonly reason: string;
  readonly createdAt: string;
}

export interface CreateInvoiceRequest {
  readonly invoiceId: string;
  readonly customerId: string;
  readonly subscriptionId?: string;
  readonly lineItems: readonly InvoiceLineItem[];
  readonly issuedAt?: string;
  readonly dueAt?: string;
}

export interface InvoiceRepository {
  create(invoice: Invoice): Promise<Invoice>;
  findById(invoiceId: string): Promise<Invoice | null>;
  update(invoice: Invoice): Promise<Invoice>;
}

export interface CreditNoteRepository {
  create(creditNote: CreditNote): Promise<CreditNote>;
  findById(creditNoteId: string): Promise<CreditNote | null>;
}

const allowedTransitions: Readonly<Record<InvoiceStatus, readonly InvoiceStatus[]>> = {
  draft: ["issued", "void"],
  issued: ["partially-paid", "paid", "overdue", "void"],
  "partially-paid": ["paid", "overdue", "void"],
  overdue: ["partially-paid", "paid", "void"],
  paid: ["refunded"],
  void: [],
  refunded: []
};

function isValidDate(value: string): boolean {
  return value.trim().length > 0 && !Number.isNaN(Date.parse(value));
}

function isValidAmount(amount: MoneyAmount): boolean {
  return Number.isSafeInteger(amount.amountMinor) && amount.amountMinor >= 0;
}

function sameCurrency(a: MoneyAmount, b: MoneyAmount): boolean {
  return a.currency === b.currency;
}

export function isValidInvoiceLineItem(item: InvoiceLineItem): boolean {
  return (
    item.description.trim().length > 0 &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0 &&
    isValidAmount(item.unitAmount)
  );
}

export function calculateInvoiceSubtotal(
  lineItems: readonly InvoiceLineItem[]
): MoneyAmount | null {
  if (lineItems.length === 0 || !lineItems.every(isValidInvoiceLineItem)) {
    return null;
  }

  const currency = lineItems[0]?.unitAmount.currency;

  if (currency === undefined || !lineItems.every(
    (item) => item.unitAmount.currency === currency
  )) {
    return null;
  }

  let total = 0;

  for (const item of lineItems) {
    const lineTotal = item.quantity * item.unitAmount.amountMinor;

    if (!Number.isSafeInteger(lineTotal)) {
      return null;
    }

    total += lineTotal;

    if (!Number.isSafeInteger(total)) {
      return null;
    }
  }

  return { amountMinor: total, currency };
}

export function isValidCreateInvoiceRequest(
  request: CreateInvoiceRequest
): boolean {
  if (
    request.invoiceId.trim().length === 0 ||
    request.customerId.trim().length === 0 ||
    request.lineItems.length === 0
  ) {
    return false;
  }

  if (
    request.subscriptionId !== undefined &&
    request.subscriptionId.trim().length === 0
  ) {
    return false;
  }

  if (
    request.issuedAt !== undefined &&
    !isValidDate(request.issuedAt)
  ) {
    return false;
  }

  if (
    request.dueAt !== undefined &&
    !isValidDate(request.dueAt)
  ) {
    return false;
  }

  if (
    request.issuedAt !== undefined &&
    request.dueAt !== undefined &&
    Date.parse(request.dueAt) < Date.parse(request.issuedAt)
  ) {
    return false;
  }

  return calculateInvoiceSubtotal(request.lineItems) !== null;
}

export function isValidInvoice(invoice: Invoice): boolean {
  if (
    invoice.invoiceId.trim().length === 0 ||
    invoice.customerId.trim().length === 0 ||
    invoice.lineItems.length === 0 ||
    !invoice.lineItems.every(isValidInvoiceLineItem) ||
    !isValidAmount(invoice.subtotal) ||
    !isValidAmount(invoice.total) ||
    !isValidAmount(invoice.amountPaid)
  ) {
    return false;
  }

  const calculated = calculateInvoiceSubtotal(invoice.lineItems);

  if (
    calculated === null ||
    !sameCurrency(calculated, invoice.subtotal) ||
    calculated.amountMinor !== invoice.subtotal.amountMinor ||
    !sameCurrency(invoice.subtotal, invoice.total) ||
    !sameCurrency(invoice.total, invoice.amountPaid) ||
    invoice.total.amountMinor < invoice.subtotal.amountMinor ||
    invoice.amountPaid.amountMinor > invoice.total.amountMinor
  ) {
    return false;
  }

  if (
    !isValidDate(invoice.createdAt) ||
    !isValidDate(invoice.updatedAt)
  ) {
    return false;
  }

  if (invoice.issuedAt !== null && !isValidDate(invoice.issuedAt)) {
    return false;
  }

  if (invoice.dueAt !== null && !isValidDate(invoice.dueAt)) {
    return false;
  }

  if (invoice.paidAt !== null && !isValidDate(invoice.paidAt)) {
    return false;
  }

  if (invoice.status === "paid" && invoice.amountPaid.amountMinor !== invoice.total.amountMinor) {
    return false;
  }

  if (invoice.status === "draft" && invoice.issuedAt !== null) {
    return false;
  }

  return true;
}

export function canTransitionInvoiceStatus(
  current: InvoiceStatus,
  next: InvoiceStatus
): boolean {
  return allowedTransitions[current].includes(next);
}

export function isValidCreditNote(note: CreditNote): boolean {
  return (
    note.creditNoteId.trim().length > 0 &&
    note.invoiceId.trim().length > 0 &&
    note.customerId.trim().length > 0 &&
    note.reason.trim().length > 0 &&
    isValidAmount(note.amount) &&
    note.amount.amountMinor > 0 &&
    isValidDate(note.createdAt)
  );
}

export function isCreditNoteAmountValid(
  noteAmount: MoneyAmount,
  remainingRefundable: MoneyAmount
): boolean {
  return (
    isValidAmount(noteAmount) &&
    isValidAmount(remainingRefundable) &&
    noteAmount.amountMinor > 0 &&
    sameCurrency(noteAmount, remainingRefundable) &&
    noteAmount.amountMinor <= remainingRefundable.amountMinor
  );
}
