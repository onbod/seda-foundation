import { normalizeRoles } from "../common/roles";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import type { UserRole } from "@dbc/types";
import type { AuthUser } from "../common/decorators";

const ACCESS_COOKIE = "dbc_access_token";

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  roles: UserRole[];
  type: "access" | "refresh";
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      // The CMS signs in with an httpOnly cookie; API clients may send a Bearer header.
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => (req?.cookies?.[ACCESS_COOKIE] as string | undefined) ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>("JWT_SECRET") ?? "dev-secret-change-me",
    });
  }

  validate(payload: JwtPayload): AuthUser {
    if (payload.type !== "access") throw new UnauthorizedException();
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      roles: normalizeRoles(payload.roles ?? []),
    };
  }
}
