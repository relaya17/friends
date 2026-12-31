export type Environment = "development" | "test" | "staging" | "production";

export interface RuntimeConfig {
  readonly environment: Environment;
  readonly port: number;
  readonly host: string;
}

export type EnvironmentVariables = Readonly<
  Record<string, string | undefined>
>;

export function readRequiredEnv(
  variables: EnvironmentVariables,
  name: string
): string {
  const value = variables[name]?.trim();

  if (value === undefined || value.length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function readPort(
  variables: EnvironmentVariables,
  name = "PORT",
  fallback = 3001
): number {
  const raw = variables[name];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const parsed = Number(raw);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid port value in environment variable: ${name}`);
  }

  return parsed;
}

export function readEnvironment(
  variables: EnvironmentVariables
): Environment {
  const value = variables["NODE_ENV"] ?? "development";

  if (
    value !== "development" &&
    value !== "test" &&
    value !== "staging" &&
    value !== "production"
  ) {
    throw new Error("NODE_ENV must be development, test, staging, or production");
  }

  return value;
}