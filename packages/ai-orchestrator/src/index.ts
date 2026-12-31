import type {
  AgentDefinition,
  AgentRegistry,
  AgentTask,
  AgentTaskRepository,
  AtlasKnowledgeClient,
  AtlasKnowledgeRequest,
  AtlasKnowledgeResult
} from "@friends/ai-agents";

import {
  canAgentUseKnowledge,
  canTransitionAgentTask,
  hasAgentPermission,
  isValidAtlasKnowledgeRequest
} from "@friends/ai-agents";

export type OrchestrationStatus =
  | "completed"
  | "blocked"
  | "failed";

export interface OrchestrationRequest {
  readonly taskId: string;
  readonly agentId: string;
  readonly description: string;
  readonly knowledgeRequest: AtlasKnowledgeRequest;
  readonly requiredPermission: AgentDefinition["permissions"][number];
}

export interface OrchestrationResult {
  readonly task: AgentTask;
  readonly status: OrchestrationStatus;
  readonly knowledge: AtlasKnowledgeResult | null;
  readonly reason: string | null;
}

export interface OrchestratorDependencies {
  readonly agents: AgentRegistry;
  readonly tasks: AgentTaskRepository;
  readonly atlas: AtlasKnowledgeClient;
  readonly now: () => Date;
}

export class AgentOrchestrator {
  public constructor(
    private readonly dependencies: OrchestratorDependencies
  ) {}

  public async execute(
    request: OrchestrationRequest
  ): Promise<OrchestrationResult> {
    const existing = await this.dependencies.tasks.findById(request.taskId);

    if (existing !== null) {
      throw new Error("Task already exists");
    }

    const agent = await this.dependencies.agents.findById(request.agentId);

    const timestamp = this.dependencies.now().toISOString();

    const task: AgentTask = {
      taskId: request.taskId,
      agentId: request.agentId,
      description: request.description,
      status: "pending",
      createdAt: timestamp,
      updatedAt: timestamp
    };

    if (
      agent === null ||
      !hasAgentPermission(agent, request.requiredPermission)
    ) {
      const blockedTask: AgentTask = {
        ...task,
        status: "failed",
        updatedAt: this.dependencies.now().toISOString()
      };

      await this.dependencies.tasks.create(blockedTask);

      return {
        task: blockedTask,
        status: "blocked",
        knowledge: null,
        reason: "Agent is unavailable or lacks the required permission"
      };
    }

    if (
      request.description.trim().length === 0 ||
      !isValidAtlasKnowledgeRequest(request.knowledgeRequest)
    ) {
      throw new Error("Invalid orchestration request");
    }

    const runningTask: AgentTask = {
      ...task,
      status: "running",
      updatedAt: this.dependencies.now().toISOString()
    };

    await this.dependencies.tasks.create(runningTask);

    try {
      const knowledge = await this.dependencies.atlas.retrieve(
        request.knowledgeRequest
      );

      if (!canAgentUseKnowledge(knowledge)) {
        const failedTask: AgentTask = {
          ...runningTask,
          status: "failed",
          updatedAt: this.dependencies.now().toISOString()
        };

        await this.dependencies.tasks.update(failedTask);

        return {
          task: failedTask,
          status: "blocked",
          knowledge,
          reason: "Atlas did not return verified knowledge"
        };
      }

      const completedTask: AgentTask = {
        ...runningTask,
        status: "completed",
        updatedAt: this.dependencies.now().toISOString()
      };

      if (!canTransitionAgentTask(runningTask.status, completedTask.status)) {
        throw new Error("Invalid task status transition");
      }

      await this.dependencies.tasks.update(completedTask);

      return {
        task: completedTask,
        status: "completed",
        knowledge,
        reason: null
      };
    } catch (error: unknown) {
      const failedTask: AgentTask = {
        ...runningTask,
        status: "failed",
        updatedAt: this.dependencies.now().toISOString()
      };

      await this.dependencies.tasks.update(failedTask);

      return {
        task: failedTask,
        status: "failed",
        knowledge: null,
        reason: error instanceof Error ? error.message : "Unknown orchestration error"
      };
    }
  }
}