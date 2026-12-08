import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "@fastify/helmet";
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { mkdirSync } from "node:fs";
import { MAX_UPLOAD_BYTES, UPLOAD_ROUTE, uploadDir } from "./media/media-storage";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: process.env.NODE_ENV !== "test",
      trustProxy: true,
    }),
    // Exposes req.rawBody — needed to verify Monime webhook signatures.
    { rawBody: true },
  );

  await app.register(helmet, {
    contentSecurityPolicy: false, // API only; CSP handled by frontends
    // Uploaded images are shown on the website and CMS (other origins).
    crossOriginResourcePolicy: { policy: "cross-origin" },
  });
  await app.register(cookie);
  await app.register(multipart, {
    limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  });

  // Uploaded media, served publicly (outside the /api/v1 prefix).
  mkdirSync(uploadDir(), { recursive: true });
  await app.register(fastifyStatic, {
    root: uploadDir(),
    prefix: UPLOAD_ROUTE,
    decorateReply: false,
    index: false,
    list: false,
    dotfiles: "deny",
    immutable: true,
    maxAge: "365d",
  });

  app.setGlobalPrefix("api/v1");
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001")
      .split(",")
      .map((o) => o.trim()),
    credentials: true,
  });

  // Request validation is done per-route with ZodValidationPipe
  // (schemas in @dbc/validation), so no global class-validator pipe.
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Dream Big for Children API")
    .setDescription("Backend API for the DBC platform")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, "0.0.0.0");
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}/api/v1`);
}

void bootstrap();
