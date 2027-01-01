import { CreatePermissionDto } from "../dto/permission.dto";
import { Permission } from "../entities/permission.entity";

export interface IPermissionService {
    addPermission(dto: CreatePermissionDto, userId: string): Promise<Permission>
}