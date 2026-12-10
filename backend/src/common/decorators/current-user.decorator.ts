import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UsuarioActual } from '../types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioActual => ctx.switchToHttp().getRequest().user,
);
