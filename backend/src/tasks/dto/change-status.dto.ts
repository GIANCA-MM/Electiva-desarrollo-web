import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { EstadoTarea } from '@prisma/client';
import { ESTADOS } from '../task-states';

export class ChangeStatusDto {
  @ApiProperty({ enum: ESTADOS })
  @IsIn(ESTADOS, { message: 'Estado inválido' })
  estado: EstadoTarea;
}
