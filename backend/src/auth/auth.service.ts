import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Mismo mensaje para correo o contraseña incorrectos: no revela cuál falló.
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const access_token = await this.jwt.signAsync({ sub: user.id, rol: user.rol });
    return { access_token, usuario: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol } };
  }
}
