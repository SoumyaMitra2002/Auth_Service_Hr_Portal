import { CreatePermissionDto } from "../dto/permission.repository.dto";
import { Permission } from "../entities/permission.entity";

export interface IPermissionRepository{
    addPermission(dto:CreatePermissionDto,userId:string):Promise<Permission>;
}