import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class AddMemberDto {
  @ApiProperty({ example: 4 })
  @IsInt({ message: 'user_id inválido' })
  user_id: number;
}
