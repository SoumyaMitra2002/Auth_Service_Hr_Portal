import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionCode } from '../enums/rbac.enum';
import { PERMISSIONS_KEY } from '../decorator/permission.decorator';
import { RolePermission } from '../../modules/permission/entities/role_permission.entity';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<PermissionCode[]>(
      PERMISSIONS_KEY,
      [context.getHandler, context.getClass],
    );
    if (!requiredRoles) return true;
    const user = context.switchToHttp().getRequest();
    const userPermission: PermissionCode[] = user?.role?.role_permission
      ?.getItems()
      .filter((rp: RolePermission) => rp.is_active && rp.is_deleted)
      .map((rp: RolePermission) => rp.permission.code);
    return requiredRoles.every((permission) =>
      userPermission.includes(permission),
    );
  }
}
