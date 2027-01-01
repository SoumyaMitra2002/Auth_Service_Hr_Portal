import { Migration } from '@mikro-orm/migrations';

export class Migration20261231061222_AddRBACTables extends Migration {

  override name = 'Migration20261231061222_AddRBACTables';

  override up(): void | Promise<void> {
    this.addSql(`create table "permission" ("id" varchar(255) not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "code" text not null, "description" varchar(255) null, primary key ("id"));`);
    this.addSql(`alter table "permission" add constraint "permission_code_unique" unique ("code");`);

    this.addSql(`create table "role" ("id" uuid not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "role_code" text not null, "role_name" varchar(255) not null, primary key ("id"));`);
    this.addSql(`alter table "role" add constraint "role_role_code_unique" unique ("role_code");`);

    this.addSql(`create table "role_permission" ("id" varchar(255) not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "role_id" uuid not null, "permission_id" varchar(255) not null, primary key ("id"));`);

    this.addSql(`create table "users" ("id" uuid not null, "is_active" boolean not null default true, "is_deleted" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, "created_by" uuid not null, "updated_by" uuid null, "name" varchar(255) not null, "email" varchar(255) not null, "password" varchar(255) not null, "role_id" uuid null, "reset_token" varchar(255) null, "reset_token_expires_at" timestamptz null, primary key ("id"));`);
    this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);

    this.addSql(`alter table "permission" add constraint "permission_code_check" check ("code" in ('USER_CREATE', 'USER_READ', 'USER_UPDATE', 'USER_DELETE', 'ROLE_CREATE', 'ROLE_READ', 'ROLE_UPDATE', 'ROLE_DELETE', 'ROLE_ASSIGN', 'PERMISSION_CREATE', 'PERMISSION_READ', 'PERMISSION_UPDATE', 'PERMISSION_DELETE', 'PROFILE_READ', 'PROFILE_UPDATE', 'PASSWORD_CHANGE'));`);

    this.addSql(`alter table "role" add constraint "role_role_code_check" check ("role_code" in ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'USER'));`);

    this.addSql(`alter table "role_permission" add constraint "role_permission_role_id_foreign" foreign key ("role_id") references "role" ("id");`);
    this.addSql(`alter table "role_permission" add constraint "role_permission_permission_id_foreign" foreign key ("permission_id") references "permission" ("id");`);

    this.addSql(`alter table "users" add constraint "users_role_id_foreign" foreign key ("role_id") references "role" ("id") on delete set null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "role_permission" drop constraint "role_permission_permission_id_foreign";`);
    this.addSql(`alter table "role_permission" drop constraint "role_permission_role_id_foreign";`);
    this.addSql(`alter table "users" drop constraint "users_role_id_foreign";`);

    this.addSql(`drop table if exists "permission" cascade;`);
    this.addSql(`drop table if exists "role" cascade;`);
    this.addSql(`drop table if exists "role_permission" cascade;`);
    this.addSql(`drop table if exists "users" cascade;`);
  }

}
