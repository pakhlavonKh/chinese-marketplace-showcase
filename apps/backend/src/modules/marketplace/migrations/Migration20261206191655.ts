import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261206191655 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "marketplace_config" drop constraint if exists "marketplace_config_active_provider_check";`);

    this.addSql(`alter table if exists "marketplace_config" alter column "active_provider" type text using ("active_provider"::text);`);
    this.addSql(`alter table if exists "marketplace_config" alter column "active_provider" set default 'otapi';`);
    this.addSql(`alter table if exists "marketplace_config" add constraint "marketplace_config_active_provider_check" check("active_provider" in ('otapi', 'tmapi'));`);

    this.addSql(`alter table if exists "marketplace_product" alter column "provider_name" type text using ("provider_name"::text);`);
    this.addSql(`alter table if exists "marketplace_product" alter column "provider_name" set default 'otapi';`);
    this.addSql(`alter table if exists "marketplace_product" alter column "is_demo" type boolean using ("is_demo"::boolean);`);
    this.addSql(`alter table if exists "marketplace_product" alter column "is_demo" set default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "marketplace_config" drop constraint if exists "marketplace_config_active_provider_check";`);

    this.addSql(`alter table if exists "marketplace_config" alter column "active_provider" type text using ("active_provider"::text);`);
    this.addSql(`alter table if exists "marketplace_config" alter column "active_provider" set default 'mock';`);
    this.addSql(`alter table if exists "marketplace_config" add constraint "marketplace_config_active_provider_check" check("active_provider" in ('mock', 'otapi', 'tmapi'));`);

    this.addSql(`alter table if exists "marketplace_product" alter column "provider_name" type text using ("provider_name"::text);`);
    this.addSql(`alter table if exists "marketplace_product" alter column "provider_name" set default 'mock';`);
    this.addSql(`alter table if exists "marketplace_product" alter column "is_demo" type boolean using ("is_demo"::boolean);`);
    this.addSql(`alter table if exists "marketplace_product" alter column "is_demo" set default true;`);
  }

}
