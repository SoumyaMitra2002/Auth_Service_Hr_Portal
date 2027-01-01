import { Body, Controller, Inject, Post, Req, UseGuards } from "@nestjs/common";
import { IPermissionService } from "./interface/permission.service.interface";
import { PERMISSION_SERVICE } from "../../utils/contants";
import { CreatePermissionDto } from "./dto/permission.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";

@Controller('permission')
export class PermissionController {
    constructor(
        @Inject(PERMISSION_SERVICE)
        private readonly permissionService: IPermissionService
    ) { }

    @UseGuards(JwtAuthGuard)
    @Post('create')
    addPermission(@Req() req: any, @Body() dto: CreatePermissionDto) {
        return this.permissionService.addPermission(dto, req.user.id)
    }
}