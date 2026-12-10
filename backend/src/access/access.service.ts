import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UsuarioActual } from '../common/types';

type ProyectoConMiembros = Prisma.ProjectGetPayload<{ include: { miembros: { select: { user_id: true } } } }>;

// Centraliza "quién puede ver / gestionar qué proyecto". Lo usan proyectos y tareas.
@Injectable()
export class AccessService {
  constructor(private prisma: PrismaService) {}

  // Filtro de Prisma con los proyectos que el usuario puede ver.
  visibleWhere(user: UsuarioActual): Prisma.ProjectWhereInput {
    if (user.rol === 'admin') return {};
    return { OR: [{ lider_id: user.id }, { miembros: { some: { user_id: user.id } } }] };
  }

  async getProject(id: number): Promise<ProyectoConMiembros> {
    const p = await this.prisma.project.findUnique({ where: { id }, include: { miembros: { select: { user_id: true } } } });
    if (!p) throw new NotFoundException('Proyecto no encontrado');
    return p;
  }

  puedeVer(user: UsuarioActual, p: ProyectoConMiembros) {
    return user.rol === 'admin' || p.lider_id === user.id || p.miembros.some((m) => m.user_id === user.id);
  }

  puedeGestionar(user: UsuarioActual, p: ProyectoConMiembros) {
    return user.rol === 'admin' || (user.rol === 'lider' && p.lider_id === user.id);
  }

  async assertVer(user: UsuarioActual, projectId: number) {
    const p = await this.getProject(projectId);
    if (!this.puedeVer(user, p)) throw new ForbiddenException('No tienes acceso a este proyecto');
    return p;
  }

  async assertGestionar(user: UsuarioActual, projectId: number) {
    const p = await this.assertVer(user, projectId);
    if (!this.puedeGestionar(user, p)) throw new ForbiddenException('No tienes permiso para gestionar este proyecto');
    return p;
  }
}
