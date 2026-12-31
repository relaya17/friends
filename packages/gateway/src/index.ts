import type { Identity } from "@friends/identity";
import type { Permission } from "@friends/permissions";
import { authorize } from "@friends/permissions";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface GatewayRequest {
  readonly method: HttpMethod;
  readonly path: string;
  readonly identity: Identity | null;
  readonly body?: unknown;
}

export interface GatewayResponse<T = unknown> {
  readonly statusCode: number;
  readonly body: T;
}

export interface RouteContext {
  readonly identity: Identity | null;
  readonly body: unknown;
}

export type RouteHandler = (
  context: RouteContext
) => GatewayResponse | Promise<GatewayResponse>;

export interface RouteDefinition {
  readonly method: HttpMethod;
  readonly path: string;
  readonly access: "public" | "authenticated" | "permission";
  readonly permission?: Permission;
  readonly handler: RouteHandler;
}

export class GatewayRouter {
  private readonly routes = new Map<string, RouteDefinition>();

  public register(route: RouteDefinition): void {
    if (!route.path.startsWith("/") || route.path.includes("?")) {
      throw new Error("Route path must be an absolute path without query parameters");
    }

    if (route.access === "permission" && route.permission === undefined) {
      throw new Error("Permission routes must declare a permission");
    }

    if (route.access !== "permission" && route.permission !== undefined) {
      throw new Error("Only permission routes may declare a permission");
    }

    const key = `${route.method}:${route.path}`;

    if (this.routes.has(key)) {
      throw new Error(`Duplicate route: ${key}`);
    }

    this.routes.set(key, route);
  }

  public async dispatch(request: GatewayRequest): Promise<GatewayResponse> {
    const key = `${request.method}:${request.path}`;
    const route = this.routes.get(key);

    if (route === undefined) {
      return { statusCode: 404, body: { error: "NOT_FOUND" } };
    }

    if (route.access !== "public" && request.identity === null) {
      return { statusCode: 401, body: { error: "UNAUTHENTICATED" } };
    }

    if (route.access === "permission" && request.identity !== null) {
      const permission = route.permission;

      if (permission === undefined) {
        return { statusCode: 500, body: { error: "ROUTE_CONFIGURATION_ERROR" } };
      }

      const decision = authorize(request.identity, permission);

      if (!decision.allowed) {
        return { statusCode: 403, body: { error: decision.reason } };
      }
    }

    return route.handler({
      identity: request.identity,
      body: request.body
    });
  }
}