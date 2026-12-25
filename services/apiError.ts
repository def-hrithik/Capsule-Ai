export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly requestId: string;
  readonly details: ReadonlyArray<{ field: string; issue: string }>;

  constructor(params: {
    code: string;
    message: string;
    status: number;
    requestId?: string;
    details?: ReadonlyArray<{ field: string; issue: string }>;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.code = params.code;
    this.status = params.status;
    this.requestId = params.requestId ?? "mock-req";
    this.details = params.details ?? [];
  }
}
