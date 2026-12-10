import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AccessService } from '../access/access.service';
import { UsuarioActual } from '../common/types';
import { fechaISO, toTaskDto } from '../common/dto-mappers';
import { aFecha, fechaValida, hoyISO } from '../common/dates';
import { unprocessable } from '../common/errors';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { TRANSICIONES } from './task-states';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService, private access: AccessService) {}

  // ---------- reglas ----------
  private validar(o: { responsable_id?: number | null; fecha_limite?: string; minFecha: string; miembros: number[] }) {
    const errores: Record<string, string> = {};
    if (o.fecha_limite !== undefined) {
      if (!fechaValida(o.fecha_limite)) errores.fecha_limite = 'Fecha inválida';
      else if (o.fecha_limite < o.minFecha) errores.fecha_limite = 'La fecha límite no puede ser anterior a la de creación';
    }
    if (o.responsable_id != null && !o.miembros.includes(o.responsable_id)) {
      errores.responsable_id = 'El responsable debe ser integrante del proyecto';
    }
    if (Object.keys(errores).length) throw unprocessable(errores);
  }

  private async getTask(id: number) {
    const t = await this.prisma.task.findUnique({ where: { id } });
    if (!t) throw new NotFoundException('Tarea no encontrada');
    return t;
  }

  // ---------- consultas ----------
  async list(user: UsuarioActual, q: QueryTasksDto) {
    const and: Prisma.TaskWhereInput[] = [{ project: this.access.visibleWhere(user) }];
    if (q.project_id) and.push({ project_id: q.project_id });
    if (q.estado) and.push({ estado: q.estado });
    if (q.prioridad) and.push({ prioridad: q.prioridad });
    if (q.responsable_id) and.push({ responsable_id: q.responsable_id });
    if (q.texto) and.push({ titulo: { contains: q.texto, mode: 'insensitive' } });
    if (q.vence_antes) and.push({ fecha_limite: { lte: aFecha(q.vence_antes) } });
    if (q.vencidas) and.push({ estado: { not: 'completada' }, fecha_limite: { lt: aFecha(hoyISO()) } });
    const ts = await this.prisma.task.findMany({ where: { AND: and }, orderBy: { id: 'asc' } });
    return ts.map(toTaskDto);
  }

  async listByProject(user: UsuarioActual, projectId: number) {
    await this.access.assertVer(user, projectId);
    const ts = await this.prisma.task.findMany({ where: { project_id: projectId }, orderBy: { id: 'asc' } });
    return ts.map(toTaskDto);
  }

  async get(user: UsuarioActual, id: number) {
    const t = await this.getTask(id);
    await this.access.assertVer(user, t.project_id);
    return toTaskDto(t);
  }

  async history(user: UsuarioActual, id: number) {
    const t = await this.getTask(id);
    await this.access.assertVer(user, t.project_id);
    const rows = await this.prisma.taskHistory.findMany({
      where: { task_id: id },
      orderBy: { fecha: 'desc' },
      include: { user: { select: { id: true, nombre: true } } },
    });
    return rows.map((h) => ({
      id: h.id,
      estado_anterior: h.estado_anterior,
      estado_nuevo: h.estado_nuevo,
      fecha: h.fecha,
      usuario: h.user,
    }));
  }

  // ---------- escritura ----------
  async create(user: UsuarioActual, projectId: number, dto: CreateTaskDto) {
    const project = await this.access.assertGestionar(user, projectId);
    this.validar({
      responsable_id: dto.responsable_id,
      fecha_limite: dto.fecha_limite,
      minFecha: hoyISO(),
      miembros: project.miembros.map((m) => m.user_id),
    });
    const t = await this.prisma.task.create({
      data: {
        project_id: projectId,
        titulo: dto.titulo,
        descripcion: dto.descripcion,
        prioridad: dto.prioridad,
        responsable_id: dto.responsable_id ?? null,
        fecha_creacion: aFecha(hoyISO()),
        fecha_limite: aFecha(dto.fecha_limite),
        historial: { create: { user_id: user.id, estado_anterior: null, estado_nuevo: 'pendiente' } },
      },
    });
    return toTaskDto(t);
  }

  async update(user: UsuarioActual, id: number, dto: UpdateTaskDto) {
    const task = await this.getTask(id);
    const project = await this.access.assertGestionar(user, task.project_id);
    this.validar({
      responsable_id: dto.responsable_id,
      fecha_limite: dto.fecha_limite,
      minFecha: fechaISO(task.fecha_creacion)!,
      miembros: project.miembros.map((m) => m.user_id),
    });
    const t = await this.prisma.task.update({
      where: { id },
      data: {
        titulo: dto.titulo,
        descripcion: dto.descripcion,
        prioridad: dto.prioridad,
        responsable_id: dto.responsable_id, // undefined = sin cambio; null = quitar responsable
        fecha_limite: dto.fecha_limite ? aFecha(dto.fecha_limite) : undefined,
      },
    });
    return toTaskDto(t);
  }

  async changeStatus(user: UsuarioActual, id: number, dto: ChangeStatusDto) {
    const task = await this.getTask(id);
    const project = await this.access.assertVer(user, task.project_id);
    // Admin/líder cambian cualquier tarea del proyecto; un integrante solo las suyas.
    if (!this.access.puedeGestionar(user, project) && task.responsable_id !== user.id) {
      throw new ForbiddenException('Solo puedes cambiar el estado de las tareas que tienes asignadas');
    }
    if (!TRANSICIONES[task.estado].includes(dto.estado)) {
      throw new ConflictException(`Transición no permitida: ${task.estado} → ${dto.estado}`);
    }
    const [t] = await this.prisma.$transaction([
      this.prisma.task.update({ where: { id }, data: { estado: dto.estado } }),
      this.prisma.taskHistory.create({
        data: { task_id: id, user_id: user.id, estado_anterior: task.estado, estado_nuevo: dto.estado },
      }),
    ]);
    return toTaskDto(t);
  }

  async remove(user: UsuarioActual, id: number) {
    const task = await this.getTask(id);
    await this.access.assertGestionar(user, task.project_id);
    await this.prisma.task.delete({ where: { id } });
  }
}
