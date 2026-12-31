import { describe, expect, it } from "vitest";
import {
  canExecuteAutomation,
  canRunAutomation,
  canTransitionAutomation,
  isValidAutomationDefinition,
  isValidAutomationExecution
} from "./index.js";
import type {
  AutomationApproval,
  AutomationDefinition,
  AutomationExecution
} from "./index.js";

const automation: AutomationDefinition = {
  automationId: "auto-001",
  name: "Content review",
  description: "Review pending content",
  trigger: "manual",
  action: "content.review",
  status: "active",
  requiresApproval: true,
  createdAt: "2026-12-31T10:00:00.000Z",
  updatedAt: "2026-12-31T10:00:00.000Z"
};

const approval: AutomationApproval = {
  approvalId: "approval-001",
  executionId: "execution-001",
  approvedBy: "admin-001",
  status: "approved"
};

const execution: AutomationExecution = {
  executionId: "execution-001",
  automationId: "auto-001",
  status: "completed",
  startedAt: "2026-12-31T10:00:00.000Z",
  completedAt: "2026-12-31T10:01:00.000Z",
  error: null
};

describe("Automation", () => {
  it("validates a correct automation definition", () => {
    expect(isValidAutomationDefinition(automation)).toBe(true);
  });

  it("rejects an empty automation name", () => {
    expect(isValidAutomationDefinition({
      ...automation,
      name: " "
    })).toBe(false);
  });

  it("allows only active automations to run", () => {
    expect(canRunAutomation(automation)).toBe(true);
    expect(canRunAutomation({
      ...automation,
      status: "paused"
    })).toBe(false);
  });

  it("requires approval when configured", () => {
    expect(canExecuteAutomation(automation, null, execution.executionId)).toBe(false);
    expect(canExecuteAutomation(automation, approval, execution.executionId)).toBe(true);
  });

  it("rejects approval without an approver", () => {
    expect(canExecuteAutomation(automation, {
      ...approval,
      approvedBy: null
    }, execution.executionId)).toBe(false);
  });

  it("rejects approval for another execution", () => {
    expect(canExecuteAutomation(automation, {
      ...approval,
      executionId: "execution-999"
    }, execution.executionId)).toBe(false);
  });

  it("allows an active automation without required approval", () => {
    expect(canExecuteAutomation({
      ...automation,
      requiresApproval: false
    }, null, execution.executionId)).toBe(true);
  });

  it("enforces automation status transitions", () => {
    expect(canTransitionAutomation("draft", "active")).toBe(true);
    expect(canTransitionAutomation("active", "paused")).toBe(true);
    expect(canTransitionAutomation("completed", "active")).toBe(false);
  });

  it("validates a completed execution", () => {
    expect(isValidAutomationExecution(execution)).toBe(true);
  });

  it("rejects completed executions without timestamps", () => {
    expect(isValidAutomationExecution({
      ...execution,
      completedAt: null
    })).toBe(false);
  });

  it("rejects completed executions containing an error", () => {
    expect(isValidAutomationExecution({
      ...execution,
      error: "Unexpected failure"
    })).toBe(false);
  });
});