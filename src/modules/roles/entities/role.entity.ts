import {
  Entity,
  Enum,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { BaseAuditEntity } from '../../../common/entities/base-audit.entity';
import { RoleCode } from '../../../common/enums/rbac.enum';
import { randomUUID } from 'crypto';
import { RolePermission } from '../../permission/entities/role_permission.entity';
import { Collection } from '@mikro-orm/core';

@Entity({ tableName: 'role' })
export class Role extends BaseAuditEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Enum({ items: () => RoleCode, unique: true })
  role_code!: string;

  @Property({ type: String })
  role_name!: string;

  @OneToMany(() => RolePermission, (rp) => rp.role)
  role_permission = new Collection<RolePermission>(this);
}
