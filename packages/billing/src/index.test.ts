import { describe, expect, it } from "vitest";
import {
  calculateInvoiceSubtotal,
  canTransitionInvoiceStatus,
  isCreditNoteAmountValid,
  isValidCreateInvoiceRequest,
  isValidCreditNote,
  isValidInvoice,
  isValidInvoiceLineItem
} from "./index.js";
import type { CreditNote, Invoice, InvoiceLineItem } from "./index.js";

const item: InvoiceLineItem = {
  description: "Monthly subscription",
  quantity: 2,
  unitAmount: { amountMinor: 1000, currency: "USD" }
};

const invoice: Invoice = {
  invoiceId: "inv-001",
  customerId: "customer-001",
  status: "issued",
  lineItems: [item],
  subtotal: { amountMinor: 2000, currency: "USD" },
  total: { amountMinor: 2000, currency: "USD" },
  amountPaid: { amountMinor: 0, currency: "USD" },
  issuedAt: "2026-12-01T00:00:00.000Z",
  dueAt: "2026-12-15T00:00:00.000Z",
  paidAt: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z"
};

describe("billing", () => {
  it("validates invoice line items", () => {
    expect(isValidInvoiceLineItem(item)).toBe(true);
    expect(isValidInvoiceLineItem({ ...item, quantity: 0 })).toBe(false);
  });

  it("calculates invoice subtotal", () => {
    expect(calculateInvoiceSubtotal([item])).toEqual({
      amountMinor: 2000,
      currency: "USD"
    });
  });

  it("rejects mixed currencies", () => {
    expect(calculateInvoiceSubtotal([
      item,
      {
        description: "Other",
        quantity: 1,
        unitAmount: { amountMinor: 500, currency: "EUR" }
      }
    ])).toBeNull();
  });

  it("rejects unsafe arithmetic", () => {
    expect(calculateInvoiceSubtotal([{
      description: "Large amount",
      quantity: 2,
      unitAmount: { amountMinor: Number.MAX_SAFE_INTEGER, currency: "USD" }
    }])).toBeNull();
  });

  it("validates invoice creation requests", () => {
    expect(isValidCreateInvoiceRequest({
      invoiceId: "inv-001",
      customerId: "customer-001",
      lineItems: [item],
      issuedAt: "2026-12-01T00:00:00.000Z",
      dueAt: "2026-12-15T00:00:00.000Z"
    })).toBe(true);
  });

  it("rejects due dates before issue dates", () => {
    expect(isValidCreateInvoiceRequest({
      invoiceId: "inv-001",
      customerId: "customer-001",
      lineItems: [item],
      issuedAt: "2026-12-15T00:00:00.000Z",
      dueAt: "2026-12-01T00:00:00.000Z"
    })).toBe(false);
  });

  it("validates an invoice", () => {
    expect(isValidInvoice(invoice)).toBe(true);
  });

  it("rejects an invoice with an incorrect total", () => {
    expect(isValidInvoice({
      ...invoice,
      total: { amountMinor: 1000, currency: "USD" }
    })).toBe(false);
  });

  it("requires a fully paid amount for paid invoices", () => {
    expect(isValidInvoice({
      ...invoice,
      status: "paid"
    })).toBe(false);
  });

  it("allows valid invoice status transitions", () => {
    expect(canTransitionInvoiceStatus("issued", "paid")).toBe(true);
    expect(canTransitionInvoiceStatus("paid", "issued")).toBe(false);
    expect(canTransitionInvoiceStatus("void", "issued")).toBe(false);
  });

  it("validates credit notes", () => {
    const note: CreditNote = {
      creditNoteId: "credit-001",
      invoiceId: "inv-001",
      customerId: "customer-001",
      amount: { amountMinor: 500, currency: "USD" },
      reason: "Partial refund",
      createdAt: "2026-12-10T00:00:00.000Z"
    };

    expect(isValidCreditNote(note)).toBe(true);
  });

  it("checks credit note limits and currency", () => {
    expect(isCreditNoteAmountValid(
      { amountMinor: 500, currency: "USD" },
      { amountMinor: 1000, currency: "USD" }
    )).toBe(true);

    expect(isCreditNoteAmountValid(
      { amountMinor: 1500, currency: "USD" },
      { amountMinor: 1000, currency: "USD" }
    )).toBe(false);

    expect(isCreditNoteAmountValid(
      { amountMinor: 500, currency: "EUR" },
      { amountMinor: 1000, currency: "USD" }
    )).toBe(false);
  });
});
