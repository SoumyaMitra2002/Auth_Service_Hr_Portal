import { Migration } from '@mikro-orm/migrations';

export class Migration20261229070027_add_role_permissions extends Migration {

  override name = 'Migration20261229070027_add_role_permissions';

  override up(): void | Promise<void> {
    this.addSql(`create table "permission" ("id" varchar(255) not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "code" text not null, "description" varchar(255) null, primary key ("id"));`);
    this.addSql(`alter table "permission" add constraint "permission_code_unique" unique ("code");`);

    this.addSql(`create table "role_permission" ("id" varchar(255) not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "role_id" uuid not null, "role_permission_id" varchar(255) not null, primary key ("id"));`);

    this.addSql(`alter table "users" drop constraint "users_role_id_fkey";`);

    this.addSql(`alter table "role" drop column "role_privilege";`);
    this.addSql(`alter table "role" alter column "id" drop default;`);
    this.addSql(`alter table "role" alter column "role_code" type text using ("role_code"::text);`);
    this.addSql(`alter table "role" alter column "created_at" drop default;`);
    this.addSql(`alter table "role" alter column "updated_at" drop default;`);
    this.addSql(`alter table "role" rename column "name" to "role_name";`);
    this.addSql(`alter table "role" drop constraint "role_role_code_key";`);
    this.addSql(`alter table "role" add constraint "role_role_code_unique" unique ("role_code");`);
    this.addSql(`alter table "role" add constraint "role_role_code_check" check ("role_code" in ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'USER'));`);

    this.addSql(`alter table "users" add "updated_by" uuid null;`);
    this.addSql(`alter table "users" alter column "id" drop default;`);
    this.addSql(`alter table "users" alter column "created_at" drop default;`);
    this.addSql(`alter table "users" alter column "updated_at" drop default;`);
    this.addSql(`alter table "users" alter column "updated_at" set not null;`);
    this.addSql(`alter table "users" add constraint "users_role_id_foreign" foreign key ("role_id") references "role" ("id") on delete set null;`);
    this.addSql(`alter table "users" drop constraint "users_email_key";`);
    this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);

    this.addSql(`alter table "permission" add constraint "permission_code_check" check ("code" in ('USER_CREATE', 'USER_READ', 'USER_UPDATE', 'USER_DELETE', 'ROLE_CREATE', 'ROLE_READ', 'ROLE_UPDATE', 'ROLE_DELETE', 'ROLE_ASSIGN', 'PERMISSION_CREATE', 'PERMISSION_READ', 'PERMISSION_UPDATE', 'PERMISSION_DELETE', 'PROFILE_READ', 'PROFILE_UPDATE', 'PASSWORD_CHANGE'));`);

    this.addSql(`alter table "role_permission" add constraint "role_permission_role_id_foreign" foreign key ("role_id") references "role" ("id");`);
    this.addSql(`alter table "role_permission" add constraint "role_permission_role_permission_id_foreign" foreign key ("role_permission_id") references "role_permission" ("id");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "role_permission" drop constraint "role_permission_role_permission_id_foreign";`);

    this.addSql(`drop table if exists "permission" cascade;`);
    this.addSql(`drop table if exists "role_permission" cascade;`);

    this.addSql(`alter table "users" drop constraint "users_role_id_foreign";`);

    this.addSql(`alter table "role" drop constraint "role_role_code_check";`);
    this.addSql(`alter table "role" add "role_privilege" jsonb null;`);
    this.addSql(`alter table "role" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "role" alter column "created_at" set default CURRENT_TIMESTAMP;`);
    this.addSql(`alter table "role" alter column "updated_at" set default CURRENT_TIMESTAMP;`);
    this.addSql(`alter table "role" alter column "role_code" type varchar(100) using ("role_code"::varchar(100));`);
    this.addSql(`alter table "role" rename column "role_name" to "name";`);
    this.addSql(`alter table "role" drop constraint "role_role_code_unique";`);
    this.addSql(`alter table "role" add constraint "role_role_code_key" unique ("role_code");`);

    this.addSql(`alter table "users" drop column "updated_by";`);
    this.addSql(`alter table "users" alter column "id" set default gen_random_uuid();`);
    this.addSql(`alter table "users" alter column "created_at" set default CURRENT_TIMESTAMP;`);
    this.addSql(`alter table "users" alter column "updated_at" set default CURRENT_TIMESTAMP;`);
    this.addSql(`alter table "users" alter column "updated_at" drop not null;`);
    this.addSql(`alter table "users" add constraint "users_role_id_fkey" foreign key ("role_id") references "role" ("id") on update no action on delete set null;`);
    this.addSql(`alter table "users" drop constraint "users_email_unique";`);
    this.addSql(`alter table "users" add constraint "users_email_key" unique ("email");`);
  }

}
