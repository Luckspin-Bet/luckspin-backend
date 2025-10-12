import { EnvironmentVariables } from '@app/config/env-vars.config';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Connection,
  createConnection,
  Document,
  Model,
  Schema,
} from 'mongoose';

const connections = new Map<string, Connection>();

@Injectable()
export class TenantConnectionService {
  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {}
  async getConnection(dbName: string): Promise<Connection> {
    if (connections.has(dbName)) return connections.get(dbName);

    const uri = `${this.configService.get<string>('mongoUri')}/${dbName}${this.configService.get<string>('mongoDbConfig') ?? ''}`;
    const conn = await createConnection(uri).asPromise();
    connections.set(dbName, conn);

    return conn;
  }

  async getModel<T extends Document>(
    dbName: string,
    name: string,
    schema: Schema,
  ): Promise<Model<T>> {
    const conn = await this.getConnection(dbName);
    if (!conn.models[name]) {
      conn.model<T>(name, schema);
    }
    return conn.model<T>(name);
  }
}
