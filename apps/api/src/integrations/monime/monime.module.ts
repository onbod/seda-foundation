import { Global, Module } from "@nestjs/common";
import { MonimeService } from "./monime.service";

@Global()
@Module({
  providers: [MonimeService],
  exports: [MonimeService],
})
export class MonimeModule {}
