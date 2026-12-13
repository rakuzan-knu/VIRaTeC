import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LearningCertificateService } from './learning-certificate.service';

@ApiTags('Learning')
@Controller('learning/certificates')
export class LearningCertificateController {
  constructor(private certificates: LearningCertificateService) {}

  @Get(':code')
  @ApiOperation({ summary: 'Check a certificate by its code' })
  @ApiResponse({ status: 404, description: 'No such certificate' })
  verify(@Param('code') code: string) {
    return this.certificates.verify(code);
  }
}
