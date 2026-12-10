import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const USER_PUBLICO = { id: true, nombre: true, email: true, rol: true } as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Nunca se expone password_hash.
  list() {
    return this.prisma.user.findMany({ select: USER_PUBLICO, orderBy: { id: 'asc' } });
  }
}
