export interface AdminIdentity {
  readonly id: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly role: "admin";
  readonly status: "active";
}

export interface AdminDashboard {
  readonly status: "available";
  readonly message: string;
}

export interface ApiHealth {
  readonly status: "ok" | "degraded";
  readonly database: string;
}

export class AdminApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly code: string
  ) {
    super(code);
    this.name = "AdminApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function authenticatedGet(
  path: string,
  token: string,
  fetcher: typeof fetch
): Promise<unknown> {
  const response = await fetcher(path, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const body = await readJson(response);

  if (!response.ok) {
    const code = isRecord(body) && typeof body.error === "string"
      ? body.error
      : `HTTP_${response.status}`;
    throw new AdminApiError(response.status, code);
  }

  return body;
}

export async function fetchAdminSession(
  token: string,
  fetcher: typeof fetch = fetch
): Promise<{ readonly user: AdminIdentity; readonly dashboard: AdminDashboard }> {
  const identityBody = await authenticatedGet(
    "/api/v1/admin/me",
    token,
    fetcher
  );
  const user = isRecord(identityBody) && isRecord(identityBody.user)
    ? identityBody.user
    : null;

  if (
    !user ||
    typeof user.id !== "string" ||
    (typeof user.email !== "string" && user.email !== null) ||
    (typeof user.displayName !== "string" && user.displayName !== null) ||
    user.role !== "admin" ||
    user.status !== "active"
  ) {
    throw new Error("INVALID_ADMIN_IDENTITY_RESPONSE");
  }

  const dashboardBody = await authenticatedGet(
    "/api/v1/admin/dashboard",
    token,
    fetcher
  );

  if (
    !isRecord(dashboardBody) ||
    dashboardBody.status !== "available" ||
    typeof dashboardBody.message !== "string"
  ) {
    throw new Error("INVALID_ADMIN_DASHBOARD_RESPONSE");
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: "admin",
      status: "active"
    },
    dashboard: {
      status: "available",
      message: dashboardBody.message
    }
  };
}

export async function fetchApiHealth(
  fetcher: typeof fetch = fetch
): Promise<ApiHealth> {
  const response = await fetcher("/api/v1/health");
  const body = await readJson(response);

  if (
    !isRecord(body) ||
    (body.status !== "ok" && body.status !== "degraded") ||
    typeof body.database !== "string" ||
    response.ok !== (body.status === "ok")
  ) {
    throw new Error("INVALID_API_HEALTH_RESPONSE");
  }

  return {
    status: body.status,
    database: body.database
  };
}
