import { EntityManager } from '@mikro-orm/postgresql';
import { CreatePermissionDto } from './dto/permission.repository.dto';
import { Permission } from './entities/permission.entity';
import { IPermissionRepository } from './interface/permission.repository.interface';
import { ConflictException, Injectable } from '@nestjs/common';

@Injectable()
export class PermissionRepository implements IPermissionRepository {
  constructor(private readonly em: EntityManager) {}
  async addPermission(
    dto: CreatePermissionDto,
    userId: string,
  ): Promise<Permission> {
    const existing = await this.em.findOne(Permission, {
      code: dto.code,
      is_active: true,
      is_deleted: false,
    });

    if (existing) {
      throw new ConflictException(
        `Permission with code ${dto.code} already exist`,
      );
    }

    const permission = this.em.create(Permission, {
      code: dto.code,
      description: dto.description,
      is_active: true,
      is_deleted: false,
      created_at: new Date(),
      created_by: userId,
    });

    this.em.persist(permission);
    await this.em.flush();

    return permission;
  }
}
