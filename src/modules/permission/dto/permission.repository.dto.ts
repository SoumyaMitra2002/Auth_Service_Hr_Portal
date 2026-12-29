import { IsEnum, IsString } from 'class-validator';
import { PermissionCode } from '../../../common/enums/rbac.enum';

export class CreatePermissionDto {
  @IsEnum(() => PermissionCode)
  code!: PermissionCode;

  @IsString()
  description?: string;
}
