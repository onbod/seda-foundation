import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { UserRole } from "@dbc/types";
import { ROLES_KEY, type AuthUser } from "../decorators";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthUser }>();
    const user = request.user;
    if (!user) throw new ForbiddenException("Not authenticated");

    const hasRole = user.roles.some((r) => required.includes(r));
    if (!hasRole) {
      throw new ForbiddenException("Insufficient permissions");
    }
    return true;
  }
}
