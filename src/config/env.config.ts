import { loadConfig } from '@app/config/env-vars.config';
const env = process.env;
const ENV = env.NODE_ENV ?? 'local';

export default () => ({
  port: env.PORT ?? 3000,
  jwtSecret: env.JWT_SECRET ?? loadConfig[ENV].JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN ?? loadConfig[ENV].JWT_EXPIRES_IN,
  mongoUri: env.BASE_MONGO_URI ?? loadConfig[ENV].BASE_MONGO_URI,
  mongoDbName: env.CORE_DB_NAME ?? loadConfig[ENV].CORE_DB_NAME,
  mongoPoolSize: env.DATABASE_POOL_SIZE ?? loadConfig[ENV].DATABASE_POOL_SIZE,
  mongoDbConfig: env.MONGO_DB_CONFIG ?? loadConfig[ENV].MONGO_DB_CONFIG,
  mongoTimeoutMs:
    env.DATABASE_TIMEOUT_MS ?? loadConfig[ENV].DATABASE_TIMEOUT_MS,
  rootDir: env.ROOT_DIR ?? loadConfig[ENV].ROOT_DIR,
  publicKey: env.PUBLIC_KEY ?? loadConfig[ENV].PUBLIC_KEY,
  privateKey: env.PRIVATE_KEY ?? loadConfig[ENV].PRIVATE_KEY,
});
