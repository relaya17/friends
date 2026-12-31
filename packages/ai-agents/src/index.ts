export type AgentStatus = "inactive" | "active" | "suspended";

export type AgentPermission =
  | "content:read"
  | "content:create"
  | "content:update"
  | "content:publish"
  | "analytics:read"
  | "system:read";

export type AtlasKnowledgeStatus =
  | "verified"
  | "unverified"
  | "not-found";

export interface AtlasKnowledgeRequest {
  readonly query: string;
  readonly context?: string;
  readonly requiredTags?: readonly string[];
}

export interface AtlasKnowledgeSource {
  readonly sourceId: string;
  readonly title: string;
  readonly version: string;
  readonly location: string;
  readonly verified: boolean;
  readonly lastVerifiedAt: string;
}

export interface AtlasKnowledgeResult {
  readonly status: AtlasKnowledgeStatus;
  readonly answer: string | null;
  readonly sources: readonly AtlasKnowledgeSource[];
  readonly retrievedAt: string;
  readonly correlationId: string;
}

export interface AtlasKnowledgeClient {
  retrieve(
    request: AtlasKnowledgeRequest
  ): Promise<AtlasKnowledgeResult>;
}

export interface AgentDefinition {
  readonly agentId: string;
  readonly name: string;
  readonly description: string;
  readonly status: AgentStatus;
  readonly permissions: readonly AgentPermission[];
  readonly requiresApprovalFor: readonly AgentPermission[];
}

export type AgentTaskStatus =
  | "pending"
  | "running"
  | "waiting-approval"
  | "completed"
  | "failed"
  | "cancelled";

export interface AgentTask {
  readonly taskId: string;
  readonly agentId: string;
  readonly description: string;
  readonly status: AgentTaskStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type ApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "expired";

export interface AgentApproval {
  readonly approvalId: string;
  readonly agentId: string;
  readonly taskId: string;
  readonly permission: AgentPermission;
  readonly status: ApprovalStatus;
  readonly decidedBy: string | null;
}

export interface AgentRegistry {
  findById(agentId: string): Promise<AgentDefinition | null>;
  list(): Promise<readonly AgentDefinition[]>;
}

export interface AgentTaskRepository {
  create(task: AgentTask): Promise<AgentTask>;
  findById(taskId: string): Promise<AgentTask | null>;
  update(task: AgentTask): Promise<AgentTask>;
}

export function isValidAtlasKnowledgeRequest(
  request: AtlasKnowledgeRequest
): boolean {
  return (
    request.query.trim().length > 0 &&
    (
      request.context === undefined ||
      request.context.trim().length > 0
    ) &&
    (
      request.requiredTags === undefined ||
      request.requiredTags.every((tag) => tag.trim().length > 0)
    )
  );
}

export function isValidAtlasKnowledgeResult(
  result: AtlasKnowledgeResult
): boolean {
  if (
    result.correlationId.trim().length === 0 ||
    Number.isNaN(Date.parse(result.retrievedAt))
  ) {
    return false;
  }

  if (result.status === "not-found") {
    return result.answer === null && result.sources.length === 0;
  }

  if (result.status === "unverified") {
    return result.answer === null;
  }

  return (
    result.answer !== null &&
    result.answer.trim().length > 0 &&
    result.sources.length > 0 &&
    result.sources.every((source) =>
      source.sourceId.trim().length > 0 &&
      source.title.trim().length > 0 &&
      source.version.trim().length > 0 &&
      source.location.trim().length > 0 &&
      source.verified &&
      !Number.isNaN(Date.parse(source.lastVerifiedAt))
    )
  );
}

export function canAgentUseKnowledge(
  result: AtlasKnowledgeResult
): boolean {
  return (
    result.status === "verified" &&
    isValidAtlasKnowledgeResult(result)
  );
}

export function isValidAgentDefinition(
  agent: AgentDefinition
): boolean {
  return (
    agent.agentId.trim().length > 0 &&
    agent.name.trim().length > 0 &&
    agent.description.trim().length > 0 &&
    new Set(agent.permissions).size === agent.permissions.length &&
    new Set(agent.requiresApprovalFor).size ===
      agent.requiresApprovalFor.length &&
    agent.requiresApprovalFor.every((permission) =>
      agent.permissions.includes(permission)
    )
  );
}

export function hasAgentPermission(
  agent: AgentDefinition,
  permission: AgentPermission
): boolean {
  return (
    agent.status === "active" &&
    agent.permissions.includes(permission)
  );
}

export function canExecuteAgentAction(
  agent: AgentDefinition,
  permission: AgentPermission,
  approval: AgentApproval | null
): boolean {
  if (!hasAgentPermission(agent, permission)) {
    return false;
  }

  if (!agent.requiresApprovalFor.includes(permission)) {
    return true;
  }

  return (
    approval !== null &&
    approval.agentId === agent.agentId &&
    approval.permission === permission &&
    approval.status === "approved" &&
    approval.decidedBy !== null &&
    approval.decidedBy.trim().length > 0
  );
}

export function canTransitionAgentTask(
  current: AgentTaskStatus,
  next: AgentTaskStatus
): boolean {
  const transitions: Readonly<
    Record<AgentTaskStatus, readonly AgentTaskStatus[]>
  > = {
    pending: ["running", "cancelled"],
    running: ["waiting-approval", "completed", "failed", "cancelled"],
    "waiting-approval": ["running", "cancelled"],
    completed: [],
    failed: [],
    cancelled: []
  };

  return transitions[current].includes(next);
}
