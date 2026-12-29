import {
  Entity,
  Enum,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { randomUUID } from 'crypto';
import { PermissionCode } from '../../../common/enums/rbac.enum';
import { BaseAuditEntity } from '../../../common/entities/base-audit.entity';
import { RolePermission } from './role_permission.entity';
import { Collection } from '@mikro-orm/core';

@Entity({ tableName: 'permission' })
export class Permission extends BaseAuditEntity {
  @PrimaryKey({ unique: true })
  id: string = randomUUID();

  @Enum({ items: () => PermissionCode, unique: true })
  code!: PermissionCode;

  @Property({ nullable: true, type: String })
  description?: string;

  @OneToMany(() => RolePermission, (rp) => rp.permission)
  role_permissions = new Collection<RolePermission>(this);
}
