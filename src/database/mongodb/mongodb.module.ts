import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { HUB_CORE, TENANT_CONN } from './mongoose.constants';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      connectionName: HUB_CORE,
      useFactory: (configService: ConfigService) => ({
        uri: `${configService.get<string>('mongoUri')}/${configService.get<string>('mongoDbName')}${configService.get<string>('mongoDbConfig', '')}`,
        minPoolSize: configService.get<number>('mongoMinPoolSize', 0),
        maxPoolSize: configService.get<number>('mongoMaxPoolSize', 20),
        connectTimeoutMS: configService.get<number>(
          'mongoConnectTimeoutMs',
          500,
        ),
        socketTimeoutMS: configService.get<number>(
          'mongoSocketTimeoutMs',
          45000,
        ),
      }),
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      connectionName: TENANT_CONN,
      useFactory: (configService: ConfigService) => ({
        uri: `${configService.get<string>('mongoUri')}/${configService.get<string>('mongoDbName')}${configService.get<string>('mongoDbConfig', '')}`,
        minPoolSize: configService.get<number>('mongoMinPoolSize', 0),
        maxPoolSize: configService.get<number>('mongoMaxPoolSize', 20),
        connectTimeoutMS: configService.get<number>(
          'mongoConnectTimeoutMs',
          500,
        ),
        socketTimeoutMS: configService.get<number>(
          'mongoSocketTimeoutMs',
          45000,
        ),
      }),
    }),
  ],
})
export class MongoDbModule {}
