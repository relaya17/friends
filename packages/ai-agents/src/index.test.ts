import { describe, expect, it } from "vitest";
import {
  canAgentUseKnowledge,
  canExecuteAgentAction,
  canTransitionAgentTask,
  hasAgentPermission,
  isValidAgentDefinition,
  isValidAtlasKnowledgeRequest,
  isValidAtlasKnowledgeResult
} from "./index.js";
import type {
  AgentApproval,
  AgentDefinition,
  AtlasKnowledgeResult
} from "./index.js";

const agent: AgentDefinition = {
  agentId: "agent-001",
  name: "Content Agent",
  description: "Works with approved content knowledge",
  status: "active",
  permissions: ["content:read", "content:create", "content:publish"],
  requiresApprovalFor: ["content:publish"]
};

const verifiedKnowledge: AtlasKnowledgeResult = {
  status: "verified",
  answer: "Approved information",
  sources: [{
    sourceId: "atlas-doc-001",
    title: "Content policy",
    version: "1.0",
    location: "atlas://policies/content",
    verified: true,
    lastVerifiedAt: "2026-12-31T10:00:00.000Z"
  }],
  retrievedAt: "2026-12-31T10:05:00.000Z",
  correlationId: "corr-001"
};

const approval: AgentApproval = {
  approvalId: "approval-001",
  agentId: "agent-001",
  taskId: "task-001",
  permission: "content:publish",
  status: "approved",
  decidedBy: "admin-001"
};

describe("AI Agents and Atlas knowledge", () => {
  it("validates Atlas knowledge requests", () => {
    expect(isValidAtlasKnowledgeRequest({ query: "Content policy" })).toBe(true);
    expect(isValidAtlasKnowledgeRequest({ query: " " })).toBe(false);
  });

  it("validates verified Atlas knowledge with provenance", () => {
    expect(isValidAtlasKnowledgeResult(verifiedKnowledge)).toBe(true);
  });

  it("rejects verified knowledge without sources", () => {
    expect(isValidAtlasKnowledgeResult({
      ...verifiedKnowledge,
      sources: []
    })).toBe(false);
  });

  it("rejects unverified sources", () => {
    expect(isValidAtlasKnowledgeResult({
      ...verifiedKnowledge,
      sources: [{
        ...verifiedKnowledge.sources[0]!,
        verified: false
      }]
    })).toBe(false);
  });

  it("allows only verified Atlas knowledge", () => {
    expect(canAgentUseKnowledge(verifiedKnowledge)).toBe(true);
    expect(canAgentUseKnowledge({
      ...verifiedKnowledge,
      status: "unverified",
      answer: null
    })).toBe(false);
  });

  it("does not allow missing Atlas knowledge", () => {
    expect(canAgentUseKnowledge({
      status: "not-found",
      answer: null,
      sources: [],
      retrievedAt: "2026-12-31T10:05:00.000Z",
      correlationId: "corr-001"
    })).toBe(false);
  });

  it("validates agent definitions", () => {
    expect(isValidAgentDefinition(agent)).toBe(true);
  });

  it("rejects approval requirements outside agent permissions", () => {
    expect(isValidAgentDefinition({
      ...agent,
      requiresApprovalFor: ["analytics:read"]
    })).toBe(false);
  });

  it("checks agent permissions", () => {
    expect(hasAgentPermission(agent, "content:read")).toBe(true);
    expect(hasAgentPermission(agent, "analytics:read")).toBe(false);
  });

  it("denies permissions to suspended agents", () => {
    expect(hasAgentPermission({
      ...agent,
      status: "suspended"
    }, "content:read")).toBe(false);
  });

  it("allows permitted actions without approval when approval is not required", () => {
    expect(canExecuteAgentAction(agent, "content:read", null)).toBe(true);
  });

  it("blocks publication without approval", () => {
    expect(canExecuteAgentAction(agent, "content:publish", null)).toBe(false);
  });

  it("allows publication with matching approval", () => {
    expect(canExecuteAgentAction(agent, "content:publish", approval)).toBe(true);
  });

  it("rejects approval belonging to another agent", () => {
    expect(canExecuteAgentAction(agent, "content:publish", {
      ...approval,
      agentId: "other-agent"
    })).toBe(false);
  });

  it("rejects approval without an approver identity", () => {
    expect(canExecuteAgentAction(agent, "content:publish", {
      ...approval,
      decidedBy: null
    })).toBe(false);
  });

  it("enforces task status transitions", () => {
    expect(canTransitionAgentTask("pending", "running")).toBe(true);
    expect(canTransitionAgentTask("completed", "running")).toBe(false);
  });
});
