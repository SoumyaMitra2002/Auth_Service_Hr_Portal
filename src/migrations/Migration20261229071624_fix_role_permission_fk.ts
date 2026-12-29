import { Migration } from '@mikro-orm/migrations';

export class Migration20261229071624_fix_role_permission_fk extends Migration {

  override name = 'Migration20261229071624_fix_role_permission_fk';

  override up(): void | Promise<void> {
    this.addSql(`alter table "role_permission" drop constraint "role_permission_role_permission_id_foreign";`);

    this.addSql(`alter table "role_permission" rename column "role_permission_id" to "permission_id";`);
    this.addSql(`alter table "role_permission" add constraint "role_permission_permission_id_foreign" foreign key ("permission_id") references "permission" ("id");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "role_permission" drop constraint "role_permission_permission_id_foreign";`);

    this.addSql(`alter table "role_permission" rename column "permission_id" to "role_permission_id";`);
    this.addSql(`alter table "role_permission" add constraint "role_permission_role_permission_id_foreign" foreign key ("role_permission_id") references "role_permission" ("id");`);
  }

}
