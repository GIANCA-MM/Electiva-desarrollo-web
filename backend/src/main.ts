import { NestFactory } from '@nestjs/core';
import { UnprocessableEntityException, ValidationError, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/prisma-exception.filter';

// Convierte los errores de class-validator en { campo: 'mensaje' }, el formato que usa el frontend.
function aErrores(errs: ValidationError[]) {
  const out: Record<string, string> = {};
  for (const e of errs) if (e.constraints) out[e.property] = Object.values(e.constraints)[0];
  return out;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      exceptionFactory: (errs) =>
        new UnprocessableEntityException({ statusCode: 422, message: 'Datos inválidos', errores: aErrores(errs) }),
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('TaskFlow API')
    .setDescription('API REST de gestión de tareas y proyectos')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3000);
  console.log(`API:     http://localhost:${process.env.PORT ?? 3000}/api`);
  console.log(`Swagger: http://localhost:${process.env.PORT ?? 3000}/api/docs`);
}
bootstrap();
