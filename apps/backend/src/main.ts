import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { mkdirSync } from "node:fs";
import { UPLOAD_ROUTE, uploadDir, useBlobStorage } from "./media/media-storage";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Body parsers are registered below with the limits the API needs.
    bodyParser: false,
  });
  app.set("trust proxy", true);
  app.disable("x-powered-by");

  // Express defaults to a 100 KB JSON limit; keep the 1 MB the API had
  // under Fastify so long news and story bodies still fit.
  app.useBodyParser("json", { limit: "1mb" });
  app.useBodyParser("urlencoded", { limit: "1mb", extended: true });
  // Analytics beacons from the website are sent as small text/plain bodies.
  app.useBodyParser("text", { limit: "4kb", type: "text/plain" });

  app.use(
    helmet({
      contentSecurityPolicy: false, // API only; CSP handled by frontends
      // Uploaded images are shown on the website and CMS (other origins).
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(cookieParser());

  // Locally stored uploads, served publicly (outside the /api/v1 prefix).
  // With Vercel Blob the files have their own public URLs, and the function
  // filesystem is read-only, so skip creating and serving the folder.
  if (!useBlobStorage()) {
    try {
      mkdirSync(uploadDir(), { recursive: true });
      app.useStaticAssets(uploadDir(), {
        prefix: UPLOAD_ROUTE,
        index: false,
        dotfiles: "deny",
        immutable: true,
        maxAge: "365d",
      });
    } catch (err) {
      // A read-only filesystem (e.g. Vercel without Blob storage connected) must not
      // take the whole API down: only image uploads are unavailable until storage is set up.
      console.warn(
        `Uploads folder unavailable (${(err as Error).message}). ` +
          "Image uploads won't work until BLOB_READ_WRITE_TOKEN (Vercel Blob) is set.",
      );
    }
  }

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
    .setTitle("SEDA Foundation API")
    .setDescription("Backend API for the SEDA Foundation platform")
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

// A stray rejected promise (e.g. a database query that timed out after its request
// had already failed) must not take every other request down with the process.
process.on("unhandledRejection", (reason) => {
  // eslint-disable-next-line no-console
  console.error("Unhandled promise rejection:", reason);
});

void bootstrap();
