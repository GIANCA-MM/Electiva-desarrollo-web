import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateTaskDto {
  @ApiProperty({ example: 'Diseñar maqueta de inicio' })
  @Transform(trim)
  @IsString({ message: 'El título es obligatorio' })
  @MinLength(3, { message: 'El título debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El título no puede superar 100 caracteres' })
  titulo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ enum: ['baja', 'media', 'alta'] })
  @IsIn(['baja', 'media', 'alta'], { message: 'Selecciona una prioridad' })
  prioridad: 'baja' | 'media' | 'alta';

  @ApiPropertyOptional({ description: 'Debe ser integrante del proyecto', nullable: true })
  @IsOptional()
  @IsInt({ message: 'Responsable inválido' })
  responsable_id?: number | null;

  @ApiProperty({ example: '2026-12-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha inválida (AAAA-MM-DD)' })
  fecha_limite: string;
}
