import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { newsletterSchema } from "@dbc/validation";
import type { NewsletterInput } from "@dbc/validation";
import { NewsletterService } from "./newsletter.service";
import { Public } from "../common/decorators";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("newsletter")
@Controller("newsletter")
export class NewsletterController {
  constructor(private newsletter: NewsletterService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("subscribe")
  subscribe(@Body(new ZodValidationPipe(newsletterSchema)) body: NewsletterInput) {
    return this.newsletter.subscribe(body);
  }

  @Public()
  @Post("unsubscribe")
  unsubscribe(@Body() body: { email: string }) {
    return this.newsletter.unsubscribe(body.email);
  }
}
