import { Global, Module } from "@nestjs/common";
import { ImpactMetricsController } from "./impact-metrics.controller";
import { ImpactMetricsService } from "./impact-metrics.service";

@Global()
@Module({
  controllers: [ImpactMetricsController],
  providers: [ImpactMetricsService],
  exports: [ImpactMetricsService],
})
export class ImpactMetricsModule {}
