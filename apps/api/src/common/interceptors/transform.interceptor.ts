import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable, map } from "rxjs";
import type { FastifyReply } from "fastify";

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const reply = context.switchToHttp().getResponse<FastifyReply>();
    const request = context.switchToHttp().getRequest<{ method?: string }>();

    return next.handle().pipe(
      map((data) => {
        // Allow handlers to send a raw reply (streams, redirects) by returning undefined.
        if (data === undefined) return data;
        if (reply.sent) return data;
        // HEAD/204-ish: still wrap; frontends read `data`.
        void request;
        return { success: true, data };
      }),
    );
  }
}
