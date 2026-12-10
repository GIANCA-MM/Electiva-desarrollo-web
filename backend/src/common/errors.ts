import { UnprocessableEntityException } from '@nestjs/common';

// 422 con errores por campo: { campo: 'mensaje' } (el mismo formato que usa el frontend).
export const unprocessable = (errores: Record<string, string>) =>
  new UnprocessableEntityException({ statusCode: 422, message: 'Datos inválidos', errores });
