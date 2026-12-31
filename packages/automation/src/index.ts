export type AutomationStatus =
  | "draft"
  | "active"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

export type AutomationTrigger =
  | "manual"
  | "scheduled"
  | "event";

export type AutomationAction =
  | "content.review"
  | "content.notify"
  | "subscription.check"
  | "analytics.collect"
  | "system.health-check";

export interface AutomationDefinition {
  readonly automationId: string;
  readonly name: string;
  readonly description: string;
  readonly trigger: AutomationTrigger;
  readonly action: AutomationAction;
  readonly status: AutomationStatus;
  readonly requiresApproval: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AutomationExecution {
  readonly executionId: string;
  readonly automationId: string;
  readonly status: "pending" | "running" | "completed" | "failed";
  readonly startedAt: string | null;
  readonly completedAt: string | null;
  readonly error: string | null;
}

export interface AutomationApproval {
  readonly approvalId: string;
  readonly executionId: string;
  readonly approvedBy: string | null;
  readonly status: "pending" | "approved" | "rejected";
}

export interface AutomationRepository {
  findById(automationId: string): Promise<AutomationDefinition | null>;
  createExecution(execution: AutomationExecution): Promise<AutomationExecution>;
  updateExecution(execution: AutomationExecution): Promise<AutomationExecution>;
}

export interface AutomationApprovalRepository {
  findByExecutionId(executionId: string): Promise<AutomationApproval | null>;
}

export function isValidAutomationDefinition(
  automation: AutomationDefinition
): boolean {
  return (
    automation.automationId.trim().length > 0 &&
    automation.name.trim().length > 0 &&
    automation.description.trim().length > 0 &&
    Number.isFinite(Date.parse(automation.createdAt)) &&
    Number.isFinite(Date.parse(automation.updatedAt))
  );
}

export function canRunAutomation(
  automation: AutomationDefinition
): boolean {
  return automation.status === "active";
}

export function canExecuteAutomation(
  automation: AutomationDefinition,
  approval: AutomationApproval | null,
  expectedExecutionId: string
): boolean {
  if (!canRunAutomation(automation)) {
    return false;
  }

  if (!automation.requiresApproval) {
    return true;
  }

  return (
    approval !== null &&
    expectedExecutionId.trim().length > 0 &&
    approval.executionId === expectedExecutionId &&
    approval.status === "approved" &&
    approval.approvedBy !== null &&
    approval.approvedBy.trim().length > 0
  );
}

export function canTransitionAutomation(
  current: AutomationStatus,
  next: AutomationStatus
): boolean {
  const transitions: Readonly<
    Record<AutomationStatus, readonly AutomationStatus[]>
  > = {
    draft: ["active", "cancelled"],
    active: ["paused", "completed", "failed", "cancelled"],
    paused: ["active", "cancelled"],
    completed: [],
    failed: ["active", "cancelled"],
    cancelled: []
  };

  return transitions[current].includes(next);
}

export function isValidAutomationExecution(
  execution: AutomationExecution
): boolean {
  return (
    execution.executionId.trim().length > 0 &&
    execution.automationId.trim().length > 0 &&
    (
      execution.startedAt === null ||
      Number.isFinite(Date.parse(execution.startedAt))
    ) &&
    (
      execution.completedAt === null ||
      Number.isFinite(Date.parse(execution.completedAt))
    ) &&
    (
      execution.status !== "completed" ||
      (
        execution.startedAt !== null &&
        execution.completedAt !== null &&
        execution.error === null
      )
    )
  );
}