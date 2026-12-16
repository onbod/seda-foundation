import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { AuditModule } from "./audit/audit.module";
import { StoriesModule } from "./content/stories/stories.module";
import { NewsModule } from "./content/news/news.module";
import { ProgramsModule } from "./content/programs/programs.module";
import { CommunitiesModule } from "./content/communities/communities.module";
import { PartnersModule } from "./content/partners/partners.module";
import { SiteContentModule } from "./content/site-content/site-content.module";
import { CampaignsModule } from "./fundraising/campaigns/campaigns.module";
import { DonationsModule } from "./fundraising/donations/donations.module";
import { ReportsModule } from "./fundraising/reports/reports.module";
import { PledgesModule } from "./fundraising/pledges/pledges.module";
import { BrevoModule } from "./integrations/brevo/brevo.module";
import { MediaModule } from "./media/media.module";
import { ContactModule } from "./contact/contact.module";
import { NewsletterModule } from "./newsletter/newsletter.module";
import { SettingsModule } from "./settings/settings.module";
import { ImpactMetricsModule } from "./impact-metrics/impact-metrics.module";
import { HealthModule } from "./health/health.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { AnalyticsModule } from "./analytics/analytics.module";

@Module({
  imports: [
    // Reads apps/backend/.env if present, else the repo-root .env
    // (paths are relative to the working directory).
    ConfigModule.forRoot({ isGlobal: true, envFilePath: [".env", "../../.env"] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    AuthModule,
    UsersModule,
    AuditModule,
    StoriesModule,
    NewsModule,
    ProgramsModule,
    CommunitiesModule,
    PartnersModule,
    SiteContentModule,
    CampaignsModule,
    DonationsModule,
    ReportsModule,
    PledgesModule,
    BrevoModule,
    MediaModule,
    ContactModule,
    NewsletterModule,
    SettingsModule,
    ImpactMetricsModule,
    HealthModule,
    DashboardModule,
    AnalyticsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
