import { defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import * as dotenv from 'dotenv';

dotenv.config(); // Ensures CLI commands can read your .env file

export default defineConfig({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD,
  dbName: process.env.DB_NAME,

  // Where MikroORM looks for compiled and TypeScript entities
  entities: ['./dist/modules/**/entities/*.entity.js'],
  entitiesTs: ['./src/modules/**/entities/*.entity.ts'],

  extensions: [Migrator],
  migrations: {
    tableName: 'mikro_orm_migrations', // Tracks which migrations already ran
    path: 'dist/migrations',
    pathTs: 'src/migrations',
    glob: '!(*.d).{js,ts}',
    transactional: true, // Rolls back if a migration fails midway
    allOrNothing: true,
  },
});
