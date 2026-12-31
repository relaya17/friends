import { describe, expect, it, vi } from "vitest";
import { AgentOrchestrator } from "./index.js";
import type {
  AgentDefinition,
  AgentTask,
  AgentTaskRepository,
  AgentRegistry,
  AtlasKnowledgeClient,
  AtlasKnowledgeResult
} from "@friends/ai-agents";

const agent: AgentDefinition = {
  agentId: "agent-001",
  name: "Content Agent",
  description: "Uses verified Atlas knowledge",
  status: "active",
  permissions: ["content:read"],
  requiresApprovalFor: []
};

const verifiedKnowledge: AtlasKnowledgeResult = {
  status: "verified",
  answer: "Approved content policy",
  sources: [{
    sourceId: "atlas-001",
    title: "Content policy",
    version: "1.0",
    location: "atlas://policies/content",
    verified: true,
    lastVerifiedAt: "2026-12-31T10:00:00.000Z"
  }],
  retrievedAt: "2026-12-31T10:05:00.000Z",
  correlationId: "corr-001"
};

function createHarness(options?: {
  agent?: AgentDefinition | null;
  knowledge?: AtlasKnowledgeResult;
  atlasError?: Error;
  existingTask?: AgentTask | null;
}) {
  const tasks = new Map<string, AgentTask>();

  if (options?.existingTask) {
    tasks.set(options.existingTask.taskId, options.existingTask);
  }

  const repository: AgentTaskRepository = {
    findById: vi.fn(async (id) => tasks.get(id) ?? null),
    create: vi.fn(async (task) => {
      tasks.set(task.taskId, task);
      return task;
    }),
    update: vi.fn(async (task) => {
      tasks.set(task.taskId, task);
      return task;
    })
  };

  const agents: AgentRegistry = {
    findById: vi.fn(async (id) =>
      id === agent.agentId ? (options?.agent === undefined ? agent : options.agent) : null
    ),
    list: vi.fn(async () => [agent])
  };

  const atlas: AtlasKnowledgeClient = {
    retrieve: vi.fn(async () => {
      if (options?.atlasError) {
        throw options.atlasError;
      }
      return options?.knowledge ?? verifiedKnowledge;
    })
  };

  const orchestrator = new AgentOrchestrator({
    agents,
    tasks: repository,
    atlas,
    now: () => new Date("2026-12-31T12:00:00.000Z")
  });

  return { orchestrator, repository, atlas };
}

const request = {
  taskId: "task-001",
  agentId: "agent-001",
  description: "Check content policy",
  knowledgeRequest: { query: "Content policy" },
  requiredPermission: "content:read" as const
};

describe("AI Orchestrator", () => {
  it("completes a task using verified Atlas knowledge", async () => {
    const { orchestrator, repository, atlas } = createHarness();

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("completed");
    expect(result.knowledge).toEqual(verifiedKnowledge);
    expect(atlas.retrieve).toHaveBeenCalledOnce();
    expect(repository.create).toHaveBeenCalledOnce();
    expect(repository.update).toHaveBeenCalledOnce();
    expect(result.task.status).toBe("completed");
  });

  it("blocks unverified Atlas knowledge", async () => {
    const { orchestrator, repository } = createHarness({
      knowledge: {
        ...verifiedKnowledge,
        status: "unverified",
        answer: null
      }
    });

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("blocked");
    expect(result.task.status).toBe("failed");
    expect(result.reason).toContain("verified knowledge");
    expect(repository.update).toHaveBeenCalledOnce();
  });

  it("blocks when Atlas has no knowledge", async () => {
    const { orchestrator } = createHarness({
      knowledge: {
        status: "not-found",
        answer: null,
        sources: [],
        retrievedAt: "2026-12-31T10:05:00.000Z",
        correlationId: "corr-002"
      }
    });

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("blocked");
    expect(result.knowledge?.status).toBe("not-found");
  });

  it("blocks an agent without the required permission", async () => {
    const { orchestrator, atlas, repository } = createHarness({
      agent: {
        ...agent,
        permissions: []
      }
    });

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("blocked");
    expect(atlas.retrieve).not.toHaveBeenCalled();
    expect(repository.create).toHaveBeenCalledOnce();
  });

  it("blocks when the agent does not exist", async () => {
    const { orchestrator, atlas } = createHarness({
      agent: null
    });

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("blocked");
    expect(atlas.retrieve).not.toHaveBeenCalled();
  });

  it("rejects duplicate task identifiers", async () => {
    const existingTask: AgentTask = {
      taskId: request.taskId,
      agentId: request.agentId,
      description: request.description,
      status: "completed",
      createdAt: "2026-12-31T10:00:00.000Z",
      updatedAt: "2026-12-31T10:05:00.000Z"
    };

    const { orchestrator, atlas } = createHarness({ existingTask });

    await expect(orchestrator.execute(request)).rejects.toThrow(
      "Task already exists"
    );

    expect(atlas.retrieve).not.toHaveBeenCalled();
  });

  it("records an Atlas connection failure as a failed task", async () => {
    const { orchestrator, repository } = createHarness({
      atlasError: new Error("Atlas unavailable")
    });

    const result = await orchestrator.execute(request);

    expect(result.status).toBe("failed");
    expect(result.task.status).toBe("failed");
    expect(result.reason).toBe("Atlas unavailable");
    expect(repository.update).toHaveBeenCalledOnce();
  });

  it("rejects an empty task description", async () => {
    const { orchestrator, atlas } = createHarness();

    await expect(orchestrator.execute({
      ...request,
      description: " "
    })).rejects.toThrow("Invalid orchestration request");

    expect(atlas.retrieve).not.toHaveBeenCalled();
  });

  it("rejects an empty Atlas query", async () => {
    const { orchestrator, atlas } = createHarness();

    await expect(orchestrator.execute({
      ...request,
      knowledgeRequest: { query: " " }
    })).rejects.toThrow("Invalid orchestration request");

    expect(atlas.retrieve).not.toHaveBeenCalled();
  });
});
