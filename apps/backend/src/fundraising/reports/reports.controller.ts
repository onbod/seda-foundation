import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators";
import { ReportsService } from "./reports.service";

@ApiTags("reports")
@Controller("reports")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("SUPER_ADMIN", "ADMIN", "FINANCE")
export class ReportsController {
  constructor(private reports: ReportsService) {}

  @Get("donations/summary")
  summary() {
    return this.reports.summary();
  }

  @Get("donations/timeseries")
  async timeseries(@Query("days") days?: string) {
    const d = Math.min(365, Math.max(7, Number(days) || 30));
    return this.reports.timeseries(d);
  }
}
