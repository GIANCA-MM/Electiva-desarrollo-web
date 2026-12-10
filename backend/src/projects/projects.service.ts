import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../access/access.service';
import { USER_PUBLICO } from '../users/users.service';
import { UsuarioActual } from '../common/types';
import { toProjectDto, fechaISO } from '../common/dto-mappers';
import { aFecha, fechaValida } from '../common/dates';
import { unprocessable } from '../common/errors';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService, private access: AccessService) {}

  // ---------- reglas ----------
  private validarFechas(inicio: string, fin: string) {
    const errores: Record<string, string> = {};
    const iniOk = fechaValida(inicio);
    if (!iniOk) errores.fecha_inicio = 'Fecha inválida';
    if (!fechaValida(fin)) errores.fecha_fin = 'Fecha inválida';
    else if (iniOk && fin < inicio) errores.fecha_fin = 'La fecha de fin no puede ser anterior a la de inicio';
    if (Object.keys(errores).length) throw unprocessable(errores);
  }

  private async validarLider(lider_id: number) {
    const l = await this.prisma.user.findUnique({ where: { id: lider_id } });
    if (!l || l.rol === 'integrante') {
      throw unprocessable({ lider_id: 'El líder debe ser un usuario con rol líder o administrador' });
    }
  }

  // ---------- proyectos ----------
  async list(user: UsuarioActual) {
    const ps = await this.prisma.project.findMany({ where: this.access.visibleWhere(user), orderBy: { id: 'asc' } });
    return ps.map(toProjectDto);
  }

  async get(user: UsuarioActual, id: number) {
    const { miembros, ...p } = await this.access.assertVer(user, id);
    return toProjectDto(p);
  }

  async create(dto: CreateProjectDto) {
    this.validarFechas(dto.fecha_inicio, dto.fecha_fin);
    await this.validarLider(dto.lider_id);
    const p = await this.prisma.project.create({
      data: {
        nombre: dto.nombre,
        descripcion: dto.descripcion,
        fecha_inicio: aFecha(dto.fecha_inicio),
        fecha_fin: aFecha(dto.fecha_fin),
        estado: dto.estado ?? 'activo',
        lider_id: dto.lider_id,
        miembros: { create: { user_id: dto.lider_id } }, // el líder es integrante de su proyecto
      },
    });
    return toProjectDto(p);
  }

  async update(user: UsuarioActual, id: number, dto: UpdateProjectDto) {
    const actual = await this.access.assertGestionar(user, id);
    this.validarFechas(dto.fecha_inicio ?? fechaISO(actual.fecha_inicio)!, dto.fecha_fin ?? fechaISO(actual.fecha_fin)!);

    const cambiaLider = dto.lider_id !== undefined && dto.lider_id !== actual.lider_id;
    if (cambiaLider) {
      if (user.rol !== 'admin') throw new ForbiddenException('Solo el administrador puede cambiar el líder');
      await this.validarLider(dto.lider_id!);
    }

    const [p] = await this.prisma.$transaction([
      this.prisma.project.update({
        where: { id },
        data: {
          nombre: dto.nombre,
          descripcion: dto.descripcion,
          fecha_inicio: dto.fecha_inicio ? aFecha(dto.fecha_inicio) : undefined,
          fecha_fin: dto.fecha_fin ? aFecha(dto.fecha_fin) : undefined,
          estado: dto.estado,
          lider_id: cambiaLider ? dto.lider_id : undefined,
        },
      }),
      ...(cambiaLider
        ? [
            this.prisma.projectMember.upsert({
              where: { project_id_user_id: { project_id: id, user_id: dto.lider_id! } },
              create: { project_id: id, user_id: dto.lider_id! },
              update: {},
            }),
          ]
        : []),
    ]);
    return toProjectDto(p);
  }

  async remove(id: number) {
    await this.prisma.project.delete({ where: { id } }); // P2025 -> 404; las tareas y miembros se eliminan en cascada
  }

  // ---------- integrantes ----------
  async listMembers(user: UsuarioActual, id: number) {
    await this.access.assertVer(user, id);
    const rows = await this.prisma.projectMember.findMany({
      where: { project_id: id },
      include: { user: { select: USER_PUBLICO } },
      orderBy: { user_id: 'asc' },
    });
    return rows.map((r) => r.user);
  }

  async addMember(user: UsuarioActual, id: number, userId: number) {
    await this.access.assertGestionar(user, id);
    const u = await this.prisma.user.findUnique({ where: { id: userId }, select: USER_PUBLICO });
    if (!u) throw unprocessable({ user_id: 'El usuario no existe' });
    const ya = await this.prisma.projectMember.findUnique({ where: { project_id_user_id: { project_id: id, user_id: userId } } });
    if (ya) throw new ConflictException('El usuario ya es integrante del proyecto');
    await this.prisma.projectMember.create({ data: { project_id: id, user_id: userId } });
    return u;
  }

  async removeMember(user: UsuarioActual, id: number, userId: number) {
    const p = await this.access.assertGestionar(user, id);
    if (userId === p.lider_id) throw new ConflictException('No se puede retirar al líder del proyecto');
    const asignadas = await this.prisma.task.count({ where: { project_id: id, responsable_id: userId } });
    if (asignadas > 0) {
      throw new ConflictException(`El integrante tiene ${asignadas} tarea(s) asignada(s); reasígnalas antes de retirarlo`);
    }
    const r = await this.prisma.projectMember.deleteMany({ where: { project_id: id, user_id: userId } });
    if (r.count === 0) throw new NotFoundException('El usuario no es integrante de este proyecto');
  }
}
