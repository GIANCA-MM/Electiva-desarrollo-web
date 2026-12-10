import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches } from 'class-validator';
import { EstadoTarea } from '@prisma/client';
import { ESTADOS } from '../task-states';

export class QueryTasksDto {
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() project_id?: number;
  @ApiPropertyOptional({ enum: ESTADOS }) @IsOptional() @IsIn(ESTADOS) estado?: EstadoTarea;
  @ApiPropertyOptional({ enum: ['baja', 'media', 'alta'] }) @IsOptional() @IsIn(['baja', 'media', 'alta']) prioridad?: 'baja' | 'media' | 'alta';
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() responsable_id?: number;
  @ApiPropertyOptional({ example: '2026-12-31', description: 'Tareas con fecha límite hasta esa fecha' })
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) vence_antes?: string;
  @ApiPropertyOptional({ description: 'Busca en el título' }) @IsOptional() @IsString() texto?: string;
  @ApiPropertyOptional({ description: 'true = solo tareas vencidas (no completadas con fecha límite pasada)' })
  @IsOptional() @Transform(({ value }) => value === 'true' || value === true) @IsBoolean() vencidas?: boolean;
}
