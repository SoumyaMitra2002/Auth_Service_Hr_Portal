import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { AuthModule } from './modules/auth/auth.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { MailerModule } from './modules/email/email.module';
import { Migrator } from '@mikro-orm/migrations';
import { SeedModule } from './utils/seed_admin/seed_admin.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MikroOrmModule.forRootAsync({
      driver: PostgreSqlDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        driver: PostgreSqlDriver,
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT', 5432),
        user: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        dbName: config.get<string>('DB_NAME'),
        schema: config.get<string>('DB_SCHEMA', 'dev_uat'),
        autoLoadEntities: true,
        discovery: {
          warnWhenNoEntities: false, // Prevents startup crash while you have 0 entities
        },
        entities: ['./dist/modules/**/entities/*.entity.js'],
        entitiesTs: ['./src/modules/**/entities/*.entity.ts'],
        extensions: [Migrator],
        migrations: {
          tableName: 'mikro_orm_migrations',
          path: './dist/migrations',
          pathTs: './src/migrations',
          glob: '!(*.d).{js,ts}',
          transactional: true,
          allOrNothing: true,
        },
      }),
    }),
    AuthModule,
    MailerModule,
    SeedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
