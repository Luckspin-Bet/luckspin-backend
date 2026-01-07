import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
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
