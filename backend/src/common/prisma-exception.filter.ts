import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Prisma } from '@prisma/client';

// Traduce errores de la base de datos a códigos HTTP coherentes.
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(e: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const mapa: Record<string, [number, string]> = {
      P2002: [409, 'Ya existe un registro con esos datos'],
      P2003: [409, 'La operación viola una relación con otros datos'],
      P2025: [404, 'Recurso no encontrado'],
    };
    const [statusCode, message] = mapa[e.code] ?? [500, 'Error de base de datos'];
    res.status(statusCode).json({ statusCode, message });
  }
}
