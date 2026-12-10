import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class CreateProjectDto {
  @ApiProperty({ example: 'Sitio web institucional' })
  @Transform(trim)
  @IsString({ message: 'El nombre es obligatorio' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres' })
  nombre: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ example: '2026-10-01' })
  @Matches(FECHA, { message: 'Fecha inválida (AAAA-MM-DD)' })
  fecha_inicio: string;

  @ApiProperty({ example: '2026-12-20' })
  @Matches(FECHA, { message: 'Fecha inválida (AAAA-MM-DD)' })
  fecha_fin: string;

  @ApiPropertyOptional({ enum: ['activo', 'finalizado'] })
  @IsOptional()
  @IsIn(['activo', 'finalizado'], { message: 'Estado inválido' })
  estado?: 'activo' | 'finalizado';

  @ApiProperty({ example: 2 })
  @IsInt({ message: 'Selecciona un líder' })
  lider_id: number;
}
