import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { DashboardService } from "./dashboard.service";

/** Roles that may see the activity feed (it is built from the audit log). */
const ACTIVITY_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

@ApiTags("dashboard")
@Controller("dashboard")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE", "AUTHOR", "VIEWER")
export class DashboardController {
  constructor(private dashboard: DashboardService) {}

  /** Live counts for the CMS dashboard, plus recent activity for administrators. */
  @Get("summary")
  async summary(@CurrentUser() user: AuthUser) {
    const canSeeActivity = user.roles.some((r) => (ACTIVITY_ROLES as readonly string[]).includes(r));
    const [stats, activity] = await Promise.all([
      this.dashboard.stats(),
      canSeeActivity ? this.dashboard.activity(8) : Promise.resolve(null),
    ]);
    return { stats, activity };
  }
}
