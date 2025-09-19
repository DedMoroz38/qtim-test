import 'reflect-metadata';
import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: +(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASS ?? 'root',
  database: process.env.DB_NAME ?? 'qtim_test',

  entities: ['src/**/*.entity.ts'],

  migrations: ['src/DAL/Migrations/*.ts'],

  synchronize: false,
  logging: true,
});

export default AppDataSource;
