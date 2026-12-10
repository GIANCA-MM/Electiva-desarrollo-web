import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../types';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: RolUsuario[]) => SetMetadata(ROLES_KEY, roles);
