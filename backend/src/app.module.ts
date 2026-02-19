import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from './common/common.module';
import { PatentsModule } from './modules/patents/patents.module';
import { AiGatewayModule } from './modules/ai-gateway/ai-gateway.module';
import { StorageModule } from './modules/storage/storage.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        // Check if MongoDB URI is provided
        const mongoUri = process.env.MONGODB_URI;
        
        if (mongoUri) {
          // MongoDB Configuration
          return {
            type: 'mongodb',
            url: mongoUri,
            useNewUrlParser: true,
            useUnifiedTopology: true,
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV !== 'production',
            logging: process.env.NODE_ENV === 'development',
          };
        } else {
          // PostgreSQL Configuration (fallback)
          return {
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT) || 5432,
            username: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD || 'password',
            database: process.env.DB_DATABASE || 'intellipatent',
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV !== 'production',
            logging: process.env.NODE_ENV === 'development',
          };
        }
      },
    }),
    CommonModule,
    AuthModule,
    UsersModule,
    PatentsModule,
    AiGatewayModule,
    StorageModule,
    ReportsModule,
  ],
})
export class AppModule {}