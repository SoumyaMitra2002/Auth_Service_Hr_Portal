import { Inject, Injectable } from "@nestjs/common";
import { IPermissionService } from "./interface/permission.service.interface";
import { IPermissionRepository } from "./interface/permission.repository.interface";
import { PERMISSION_REPOSITORY } from "../../utils/contants";
import { CreatePermissionDto } from "./dto/permission.dto";
import { Permission } from "./entities/permission.entity";

@Injectable()
export class PermissionService implements IPermissionService{
    constructor(
        @Inject(PERMISSION_REPOSITORY)
        private readonly permissionRepo : IPermissionRepository,
    ){}

    async addPermission(dto: CreatePermissionDto, userId: string): Promise<Permission> {
        const permission =  await this.permissionRepo.addPermission(dto,userId)
        return permission;
    }
}