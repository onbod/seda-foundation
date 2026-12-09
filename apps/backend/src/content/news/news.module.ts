import { Global, Module } from "@nestjs/common";
import { NewsController } from "./news.controller";
import { NewsService } from "./news.service";
import { NewsEngagementController } from "./news-engagement.controller";
import { NewsEngagementService } from "./news-engagement.service";

@Global()
@Module({
  controllers: [NewsController, NewsEngagementController],
  providers: [NewsService, NewsEngagementService],
  exports: [NewsService],
})
export class NewsModule {}
