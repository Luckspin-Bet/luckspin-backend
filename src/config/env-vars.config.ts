export const loadConfig = {
  local: {
    NODE_ENV: 'local',
    PORT: '3000',
    JWT_SECRET: 'Some Secret',
    JWT_EXPIRES_IN: '1d',
    BASE_MONGO_URI: 'mongodb://mongo-db:27017',
    CORE_DB_NAME: 'hub_core',
    MONGO_DB_CONFIG: '',
    DATABASE_POOL_SIZE: '5',
    DATABASE_TIMEOUT_MS: '2000',
    ROOT_DIR: process.cwd(),
    PUBLIC_KEY: 'F0a8N1JWlraZF7+lWybBdtp+32HqtHW+uaZTGfuvclY=',
    PRIVATE_KEY: '5xDE7ykHHX2mosmchHe9IuTPhhkHDtOVDINOv9vZBYk=',
  },
  dev: {
    NODE_ENV: 'local',
    PORT: '3000',
    JWT_SECRET: 'Some Secret',
    JWT_EXPIRES_IN: '1d',
    BASE_MONGO_URI: 'mongodb://mongo-db:27017',
    CORE_DB_NAME: 'hub_core',
    DATABASE_POOL_SIZE: '5',
    DATABASE_TIMEOUT_MS: '2000',
    ROOT_DIR: process.cwd(),
    PUBLIC_KEY: 'F0a8N1JWlraZF7+lWybBdtp+32HqtHW+uaZTGfuvclY=',
    PRIVATE_KEY: '5xDE7ykHHX2mosmchHe9IuTPhhkHDtOVDINOv9vZBYk=',
  },
};

export interface EnvironmentVariables {
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  mongoUri: string;
  mongoDbName: string;
  mongoPoolSize: string;
  mongoTimeoutMs: string;
  mongoDbConfig: string;
  rootDir: string;
  publicKey: string;
  privateKey: string;
}
