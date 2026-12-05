import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261205224808 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "translation_cache" drop constraint if exists "translation_cache_cache_key_unique";`);
    this.addSql(`alter table if exists "marketplace_config" drop constraint if exists "marketplace_config_key_unique";`);
    this.addSql(`create table if not exists "marketplace_config" ("id" text not null, "key" text not null, "active_provider" text check ("active_provider" in ('mock', 'otapi', 'tmapi')) not null default 'mock', "cny_to_uzs_rate" real not null default 1800, "china_domestic_shipping_cny" real not null default 12, "service_fee_percent" real not null default 8, "shipping_estimate_per_kg_uzs" real not null default 65000, "default_weight_kg" real not null default 0.5, "customs_estimate_percent" real not null default 5, "currency_buffer_percent" real not null default 2, "business_margin_percent" real not null default 12, "auto_translate_enabled" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "marketplace_config_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_marketplace_config_key_unique" ON "marketplace_config" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_marketplace_config_deleted_at" ON "marketplace_config" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "marketplace_product" ("id" text not null, "external_id" text not null, "source" text not null, "category_slug" text not null default 'electronics', "medusa_product_id" text null, "medusa_handle" text null, "original_title_zh" text not null, "original_description_zh" text not null default '', "title_uz" text null, "description_uz" text null, "title_ru" text null, "description_ru" text null, "images" jsonb not null, "original_price_cny" real not null, "converted_price_uzs" real not null, "final_price_uzs" real not null, "pricing_breakdown" jsonb null, "variants" jsonb not null, "specifications" jsonb not null, "stock_status" text not null default 'unknown', "weight_kg" real null, "original_url" text not null, "translation_status" text check ("translation_status" in ('pending', 'translated', 'manual', 'failed')) not null default 'pending', "translation_provider" text null, "provider_name" text not null default 'mock', "is_demo" boolean not null default true, "last_synced_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "marketplace_product_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_marketplace_product_deleted_at" ON "marketplace_product" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "translation_cache" ("id" text not null, "cache_key" text not null, "source_text" text not null, "text_uz" text not null, "text_ru" text not null, "provider" text not null default 'openai', "is_manual_override" boolean not null default false, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "translation_cache_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_translation_cache_cache_key_unique" ON "translation_cache" ("cache_key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_translation_cache_deleted_at" ON "translation_cache" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "marketplace_config" cascade;`);

    this.addSql(`drop table if exists "marketplace_product" cascade;`);

    this.addSql(`drop table if exists "translation_cache" cascade;`);
  }

}
