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
        uri: `${configService.get<string>('mongoUri')}/${configService.get<string>('mongoDbName')}${configService.get<string>('mongoDbConfig')}`,
        dbName: configService.get<string>('mongoDbName'),
        minPoolSize: configService.get<number>('mongoMinPoolSize', 5),
        connectTimeoutMS: configService.get<number>(
          'mongoConnectTimeoutMs',
          5000,
        ),
      }),
    }),
  ],
})
export class MongoDbModule {}
