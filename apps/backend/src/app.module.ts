import { Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import configuration from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ResearchModule } from './research/research.module';
import { ProjectsModule } from './projects/projects.module';
import { EventsModule } from './events/events.module';
import { PublicationsModule } from './publications/publications.module';
import { CommunityModule } from './community/community.module';
import { SecurityModule } from './security/security.module';
import { AdminModule } from './admin/admin.module';
import { ContentModule } from './content/content.module';
import { LearningModule } from './learning/learning.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      load: [configuration],
    }),
    LoggerModule.forRoot({
      exclude: [
        { method: RequestMethod.GET, path: 'health' },
        { method: RequestMethod.GET, path: 'health/ready' },
      ],
      pinoHttp: {
        redact: ['req.headers', 'res.headers["set-cookie"]'],
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                },
              }
            : undefined,
        level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
      },
    }),
    PrismaModule,
    SecurityModule,
    HealthModule,
    AuthModule,
    UsersModule,
    ResearchModule,
    ProjectsModule,
    EventsModule,
    PublicationsModule,
    CommunityModule,
    AdminModule,
    ContentModule,
    LearningModule,
  ],
})
export class AppModule {}
