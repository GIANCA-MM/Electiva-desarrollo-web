import { PartialType } from '@nestjs/swagger';
import { CreateTaskDto } from './create-task.dto';

// El estado NO se edita aquí: se cambia con PATCH /tasks/:id/status (valida transiciones y deja historial).
export class UpdateTaskDto extends PartialType(CreateTaskDto) {}
