import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let code = "INTERNAL_ERROR";
    let details: Record<string, unknown> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === "string") {
        message = res;
      } else if (typeof res === "object" && res !== null) {
        const r = res as Record<string, unknown>;
        message = Array.isArray(r.message)
          ? (r.message as string[]).join(", ")
          : String(r.message ?? exception.message);
        details = r.details as Record<string, unknown> | undefined;
        if (r.code) code = String(r.code);
      }
      // e.g. 400 → "BAD_REQUEST", 502 → "BAD_GATEWAY"
      if (code === "INTERNAL_ERROR") code = HttpStatus[status] ?? code;
    } else if (exception instanceof Error) {
      message = exception.message;
      // Express middleware (body-parser, static files) reports client errors
      // such as "payload too large" or "malformed JSON" via status/statusCode.
      const e = exception as { statusCode?: unknown; status?: unknown };
      const sc = typeof e.statusCode === "number" ? e.statusCode : e.status;
      if (typeof sc === "number" && sc >= 400 && sc < 500) {
        status = sc;
        code = HttpStatus[sc] ?? "BAD_REQUEST";
      }
    }

    if (status >= 500) {
      this.logger.error(
        `Unhandled error: ${exception instanceof Error ? exception.stack : String(exception)}`,
      );
      // Thrown HttpExceptions carry messages written for clients (e.g.
      // "Could not create payment session"); only hide unexpected errors,
      // whose messages may leak internals.
      if (!(exception instanceof HttpException)) {
        message = "Internal server error";
      }
    }

    if (status === HttpStatus.PAYLOAD_TOO_LARGE && message === "File too large") {
      message = "Images must be 10 MB or smaller";
    }

    reply.status(status).json({
      success: false,
      message,
      code,
      ...(details ? { details } : {}),
    });
  }
}
