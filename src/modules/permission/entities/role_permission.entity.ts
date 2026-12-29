import { randomUUID } from 'crypto';
import { BaseAuditEntity } from '../../../common/entities/base-audit.entity';
import { Entity, ManyToOne, PrimaryKey } from '@mikro-orm/decorators/legacy';
import { Role } from '../../roles/entities/role.entity';
import { Permission } from './permission.entity';

@Entity({tableName:'role_permission'})
export class RolePermission extends BaseAuditEntity {
  @PrimaryKey({ unique: true })
  id: string = randomUUID();

  @ManyToOne(() => Role)
  role!: Role;

  @ManyToOne(() => Permission)
  permission!: Permission;
}
