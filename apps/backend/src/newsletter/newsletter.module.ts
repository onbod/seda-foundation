import { Global, Module } from "@nestjs/common";
import { NewsletterController } from "./newsletter.controller";
import { NewsletterService } from "./newsletter.service";

@Global()
@Module({
  controllers: [NewsletterController],
  providers: [NewsletterService],
})
export class NewsletterModule {}
