import { Global, Module } from "@nestjs/common";
import { ContactController } from "./contact.controller";
import { ContactService } from "./contact.service";

@Global()
@Module({
  controllers: [ContactController],
  providers: [ContactService],
})
export class ContactModule {}
