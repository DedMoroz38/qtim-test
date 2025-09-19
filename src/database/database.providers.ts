import { DataSource } from 'typeorm';
import { User } from '../Auth/DAL/Entities/User.entity';
import { RefreshToken } from '../Auth/DAL/Entities/RefreshToken.entity';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      const dataSource = new DataSource({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'root',
        database: 'qtim_test',
        entities: [User, RefreshToken],
        synchronize: true,
        logging: true,
      });

      return dataSource.initialize();
    },
  },
];
