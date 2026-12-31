import type {
  PaginatedResponse,
  PaginationInput
} from "@friends/contracts";

export type DatabaseErrorCode =
  | "CONNECTION_FAILED"
  | "QUERY_FAILED"
  | "TRANSACTION_FAILED"
  | "ENTITY_NOT_FOUND"
  | "CONSTRAINT_VIOLATION";

export class DatabaseError extends Error {
  public readonly code: DatabaseErrorCode;
  public readonly causeValue: unknown;

  public constructor(
    code: DatabaseErrorCode,
    message: string,
    causeValue?: unknown
  ) {
    super(message);
    this.name = "DatabaseError";
    this.code = code;
    this.causeValue = causeValue;
  }
}

export interface EntityRecord {
  readonly id: string;
}

export interface Repository<TEntity extends EntityRecord> {
  findById(id: string): Promise<TEntity | null>;
  insert(entity: TEntity): Promise<TEntity>;
  update(id: string, changes: Partial<Omit<TEntity, "id">>): Promise<TEntity | null>;
  delete(id: string): Promise<boolean>;
  list(
    pagination: PaginationInput
  ): Promise<PaginatedResponse<TEntity>>;
}

export interface TransactionContext {
  readonly transactionId: string;
}

export interface TransactionManager {
  execute<T>(
    operation: (context: TransactionContext) => Promise<T>
  ): Promise<T>;
}

export interface DatabaseHealth {
  readonly healthy: boolean;
  readonly checkedAt: Date;
  readonly latencyMs: number;
}

export interface DatabaseAdapter {
  healthCheck(): Promise<DatabaseHealth>;
  close(): Promise<void>;
}

export function normalizePageSize(
  requested: number,
  maximum = 100
): number {
  if (!Number.isInteger(maximum) || maximum < 1) {
    throw new RangeError("Maximum page size must be a positive integer");
  }

  if (!Number.isInteger(requested) || requested < 1) {
    throw new RangeError("Page size must be a positive integer");
  }

  return Math.min(requested, maximum);
}

export function isValidEntityId(value: string): boolean {
  return value.trim().length > 0 && value.length <= 128;
}