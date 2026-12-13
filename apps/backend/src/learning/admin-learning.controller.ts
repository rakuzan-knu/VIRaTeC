import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
  Delete,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminPermission } from '@viratec/contracts';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { StaffGuard } from '../common/guards/staff.guard';
import { RequirePermissions } from '../common/decorators/staff.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Client, type ClientContext } from '../common/decorators/client-context.decorator';
import { LearnerFilterQueryDto, ListLearnersQueryDto } from './dto/learning.dto';
import { LearningReportService } from './learning-report.service';
import { LearningCertificateService } from './learning-certificate.service';

@ApiTags('Administration')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Not signed in' })
@ApiResponse({ status: 403, description: 'Staff access or permission required' })
@UseGuards(JwtAuthGuard, StaffGuard)
@Controller('admin/learning')
export class AdminLearningController {
  constructor(
    private reportService: LearningReportService,
    private certificates: LearningCertificateService,
  ) {}

  @Get()
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Learners and their progress' })
  learners(@Query() query: ListLearnersQueryDto) {
    return this.reportService.learners(query);
  }

  @Get('export')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'All learners matching the filters, for a group report' })
  exportLearners(
    @CurrentUser('id') actorId: string,
    @Query() query: LearnerFilterQueryDto,
    @Client() client: ClientContext,
  ) {
    return this.reportService.exportLearners(actorId, query, client);
  }

  @Get('mistakes')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Tasks that learners fail most often' })
  mistakes(@Query() query: LearnerFilterQueryDto) {
    return this.reportService.mistakes(query);
  }

  @Get('certificates')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Learners who earned or hold a certificate' })
  candidates() {
    return this.certificates.candidates();
  }

  @Post('certificates/:userId')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Issue a certificate to a learner who completed the course' })
  @ApiResponse({ status: 400, description: 'The course is not completed' })
  issue(
    @CurrentUser('id') actorId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Client() client: ClientContext,
  ) {
    return this.certificates.issue(actorId, userId, client);
  }

  @Delete('certificates/:code')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Revoke a certificate' })
  @ApiResponse({ status: 404, description: 'No such certificate' })
  revoke(
    @CurrentUser('id') actorId: string,
    @Param('code') code: string,
    @Client() client: ClientContext,
  ) {
    return this.certificates.revoke(actorId, code, client);
  }

  @Get(':userId')
  @RequirePermissions(AdminPermission.LEARNING_VIEW)
  @ApiOperation({ summary: 'Progress, answers and texts of one learner' })
  @ApiResponse({ status: 404, description: 'User not found' })
  report(
    @CurrentUser('id') actorId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Client() client: ClientContext,
  ) {
    return this.reportService.report(actorId, userId, client);
  }
}
