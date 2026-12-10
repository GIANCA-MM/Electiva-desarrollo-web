import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsuarioActual } from '../common/types';

@ApiTags('tasks')
@ApiBearerAuth()
@Controller()
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get('tasks')
  @ApiOperation({ summary: 'Tareas visibles, con filtros' })
  list(@CurrentUser() user: UsuarioActual, @Query() q: QueryTasksDto) {
    return this.tasks.list(user, q);
  }

  @Get('projects/:projectId/tasks')
  @ApiOperation({ summary: 'Tareas de un proyecto' })
  listByProject(@CurrentUser() user: UsuarioActual, @Param('projectId', ParseIntPipe) projectId: number) {
    return this.tasks.listByProject(user, projectId);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({ summary: 'Crear tarea (admin o líder del proyecto)' })
  create(
    @CurrentUser() user: UsuarioActual,
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasks.create(user, projectId, dto);
  }

  @Get('tasks/:id')
  @ApiOperation({ summary: 'Detalle de una tarea' })
  get(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number) {
    return this.tasks.get(user, id);
  }

  @Put('tasks/:id')
  @ApiOperation({ summary: 'Editar tarea (admin o líder del proyecto)' })
  update(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(user, id, dto);
  }

  @Patch('tasks/:id/status')
  @ApiOperation({ summary: 'Cambiar estado (valida transición y registra historial)' })
  changeStatus(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number, @Body() dto: ChangeStatusDto) {
    return this.tasks.changeStatus(user, id, dto);
  }

  @Delete('tasks/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Eliminar tarea (admin o líder del proyecto)' })
  remove(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number) {
    return this.tasks.remove(user, id);
  }

  @Get('tasks/:id/history')
  @ApiOperation({ summary: 'Historial de cambios de estado' })
  history(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number) {
    return this.tasks.history(user, id);
  }
}
