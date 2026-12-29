import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { PermissionCode } from "../enums/rbac.enum";
import { PERMISSIONS_KEY } from "../decorator/permission.decorator";

@Injectable()
class PermissionGuard implements CanActivate{
    constructor(
        private readonly  reflector : Reflector
    ){}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<PermissionCode[]>(PERMISSIONS_KEY,[context.getHandler,context.getClass])
        return true;
    }
}