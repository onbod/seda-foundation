import { Module } from "@nestjs/common";
import { ReportsController } from "./reports.controller";
import { PaymentsModule } from "../payments/payments.module";

@Module({
  imports: [PaymentsModule],
  controllers: [ReportsController],
})
export class ReportsModule {}
