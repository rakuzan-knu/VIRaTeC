import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { StaffGuard } from '../common/guards/staff.guard';
import { AdminLearningController } from './admin-learning.controller';
import { LearningReportService } from './learning-report.service';
import { LearningController } from './learning.controller';
import { LearningService } from './learning.service';
import { LearningCertificateController } from './learning-certificate.controller';
import { LearningCertificateService } from './learning-certificate.service';
import { LearningContentController } from './learning-content.controller';
import { LearningRunService } from './learning-run.service';

@Module({
  imports: [AuthModule],
  controllers: [
    LearningCertificateController,
    LearningContentController,
    LearningController,
    AdminLearningController,
  ],
  providers: [
    LearningCertificateService,
    LearningRunService,
    LearningService,
    LearningReportService,
    StaffGuard,
  ],
})
export class LearningModule {}
