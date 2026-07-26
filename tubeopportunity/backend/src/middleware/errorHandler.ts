import { Request, Response, NextFunction } from "express";
import { ApiError } from "../types";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && "body" in (err as unknown as Record<string, unknown>)) {
    res.status(400).json({ error: "Request body contains invalid JSON." });
    return;
  }

  // eslint-disable-next-line no-console
  console.error("Unexpected server error:", err instanceof Error ? err.message : err);
  res.status(500).json({ error: "An unexpected server error occurred. Please try again." });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "This endpoint does not exist." });
}
