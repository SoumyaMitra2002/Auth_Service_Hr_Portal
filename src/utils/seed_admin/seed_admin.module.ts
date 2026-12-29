import { Module } from '@nestjs/common';
import { SeedAdminService } from './seed_admin.service';

@Module({
  providers: [SeedAdminService],
})
export class SeedModule {}
