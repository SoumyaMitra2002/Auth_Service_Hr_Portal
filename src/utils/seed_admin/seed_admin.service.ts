import { EntityManager } from '@mikro-orm/postgresql';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PermissionCode, RoleCode } from '../../common/enums/rbac.enum';
import { Role } from '../../modules/roles/entities/role.entity';
import { Permission } from '../../modules/permission/entities/permission.entity';
import { RolePermission } from '../../modules/permission/entities/role_permission.entity';
import { User } from '../../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedAdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedAdminService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly config: ConfigService,
  ) {}
  async onApplicationBootstrap(): Promise<void> {
    const em = this.em.fork();

    await em.transactional(async (tx) => {
      const roleMap = new Map<RoleCode, Role>();
      const defaultRoles = [
        { role_code: RoleCode.ADMIN, role_name: 'Administrater' },
        { role_code: RoleCode.USER, role_name: 'Standard User' },
      ];

      for (const item of defaultRoles) {
        let role = await tx.findOne(Role, { role_code: item.role_code });
        if (!role) {
          role = tx.create(Role, {
            ...item,
            is_active: true,
            is_deleted: false,
            created_at: new Date(),
            created_by: '00000000-0000-0000-0000-000000000000',
          });
          tx.persist(role);
          this.logger.log(`Seeded role ${item.role_code}`);
        }
        roleMap.set(item.role_code, role);
      }

      const permissionMap = new Map<PermissionCode, Permission>();
      const allPermissions = Object.values(PermissionCode);

      for (const code of allPermissions) {
        let permission = await tx.findOne(Permission, { code });
        if (!permission) {
          permission = tx.create(Permission, {
            code,
            description: code.replace(/_/g, '').toLowerCase(),
            is_active: true,
            is_deleted: false,
            created_at: new Date(),
            created_by: '00000000-0000-0000-0000-000000000000',
          });
          tx.persist(permission);
        }
        permissionMap.set(code, permission);
      }
      await tx.flush();

      const adminRole = roleMap.get(RoleCode.ADMIN)!;
      const userRole = roleMap.get(RoleCode.USER)!;

      for (const permission of permissionMap.values()) {
        const exists = await tx.findOne(RolePermission, {
          role: adminRole,
          permission,
        });
        if (!exists) {
          tx.persist(
            tx.create(RolePermission, {
              permission: permission,
              role: adminRole,
              is_active: true,
              is_deleted: false,
              created_by: '00000000-0000-0000-0000-000000000000',
              created_at: new Date(),
            }),
          );
        }
      }

      const basicUserPermissions: PermissionCode[] = [
        PermissionCode.PROFILE_READ,
        PermissionCode.PROFILE_UPDATE,
        PermissionCode.PASSWORD_CHANGE,
      ];

      for (const code of basicUserPermissions) {
        const permission = permissionMap.get(code);
        if (!permission) continue;

        const exists = await tx.findOne(RolePermission, {
          role: userRole,
          permission,
          is_active: true,
          is_deleted: false,
        });

        if (!exists) {
          tx.persist(
            tx.create(RolePermission, {
              role: userRole,
              permission: permission,
              is_active: true,
              is_deleted: false,
              created_at: new Date(),
              created_by: '00000000-0000-0000-0000-000000000000',
            }),
          );
        }

        const adminEmail = this.config.get<string>('SEED_ADMIN_EMAIL');
        const adminPassword = this.config.get<string>('SEED_ADMIN_PASSWORD');

        if (adminEmail && adminPassword) {
          const existingAdmin = await tx.findOne(User, {
            email: adminEmail,
          });

          if (!existingAdmin) {
            const passwordHash = await bcrypt.hash(adminPassword, 10);
            const adminUser = tx.create(User, {
              name: '',
              email: adminEmail,
              password: passwordHash,
              role: adminRole,
              is_active: true,
              is_deleted: false,
              created_at: new Date(),
              created_by: '00000000-0000-0000-0000-000000000000',
            });
            tx.persist(adminUser);
            this.logger.log(`Seeded initial admin user: ${adminEmail}`);
          }
        }
        await tx.flush();
      }
    });
  }
}
