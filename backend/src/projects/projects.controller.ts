import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UsuarioActual } from '../common/types';

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private projects: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'Proyectos visibles para el usuario' })
  list(@CurrentUser() user: UsuarioActual) {
    return this.projects.list(user);
  }

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear proyecto (solo admin)' })
  create(@Body() dto: CreateProjectDto) {
    return this.projects.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un proyecto' })
  get(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number) {
    return this.projects.get(user, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Editar proyecto (admin o líder del proyecto)' })
  update(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProjectDto) {
    return this.projects.update(user, id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(204)
  @ApiOperation({ summary: 'Eliminar proyecto (solo admin)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.projects.remove(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Integrantes del proyecto' })
  listMembers(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number) {
    return this.projects.listMembers(user, id);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Añadir integrante' })
  addMember(@CurrentUser() user: UsuarioActual, @Param('id', ParseIntPipe) id: number, @Body() dto: AddMemberDto) {
    return this.projects.addMember(user, id, dto.user_id);
  }

  @Delete(':id/members/:userId')
  @HttpCode(204)
  @ApiOperation({ summary: 'Retirar integrante' })
  removeMember(
    @CurrentUser() user: UsuarioActual,
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return this.projects.removeMember(user, id, userId);
  }
}
