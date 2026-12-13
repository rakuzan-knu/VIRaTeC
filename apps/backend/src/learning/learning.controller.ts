import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AnswerStepDto, PracticeAnswerDto, SaveTextDto, TryStepDto } from './dto/learning.dto';
import { LearningRunService } from './learning-run.service';
import { LearningCertificateService } from './learning-certificate.service';
import { LearningService } from './learning.service';

@ApiTags('Learning')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Not signed in' })
@UseGuards(JwtAuthGuard)
@Controller('users/me/learning')
export class LearningController {
  constructor(
    private learningService: LearningService,
    private runService: LearningRunService,
    private certificates: LearningCertificateService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Learning progress of the current user' })
  state(@CurrentUser('id') userId: string) {
    return this.learningService.state(userId);
  }

  @Get('certificate')
  @ApiOperation({ summary: 'Certificate of the current user and what is left to earn it' })
  certificate(@CurrentUser('id') userId: string) {
    return this.certificates.mine(userId);
  }

  @Get('texts')
  @ApiOperation({ summary: 'Texts written by the current user' })
  texts(@CurrentUser('id') userId: string) {
    return this.learningService.texts(userId);
  }

  @Delete('units/:unit/checkpoint')
  @ApiOperation({ summary: 'Forget the place inside a stop' })
  clearCheckpoint(@CurrentUser('id') userId: string, @Param('unit', ParseIntPipe) unit: number) {
    return this.learningService.clearCheckpoint(userId, unit);
  }

  @Post('units/:unit/stops/:stop/answers')
  @ApiOperation({ summary: 'Check the next task of a stop and advance the run' })
  @ApiResponse({ status: 400, description: 'Unknown stop, invalid answer or task not next' })
  answer(
    @CurrentUser('id') userId: string,
    @Param('unit', ParseIntPipe) unit: number,
    @Param('stop', ParseIntPipe) stop: number,
    @Body() dto: AnswerStepDto,
  ) {
    return this.runService.answer(userId, unit, stop, dto);
  }

  @Post('units/:unit/stops/:stop/tries')
  @ApiOperation({ summary: 'Check one pick inside a matching or scanning task' })
  @ApiResponse({ status: 400, description: 'Unknown stop, invalid answer or task not next' })
  try(
    @CurrentUser('id') userId: string,
    @Param('unit', ParseIntPipe) unit: number,
    @Param('stop', ParseIntPipe) stop: number,
    @Body() dto: TryStepDto,
  ) {
    return this.runService.try(userId, unit, stop, dto);
  }

  @Post('practice/answers')
  @ApiOperation({ summary: 'Check a task that was answered wrong before' })
  @ApiResponse({ status: 400, description: 'Unknown step or no mistake on it' })
  practise(@CurrentUser('id') userId: string, @Body() dto: PracticeAnswerDto) {
    return this.runService.practise(userId, dto);
  }

  @Post('practice/tries')
  @ApiOperation({ summary: 'Check one pick while reviewing a mistake' })
  @ApiResponse({ status: 400, description: 'Unknown step or no mistake on it' })
  practiseTry(@CurrentUser('id') userId: string, @Body() dto: TryStepDto) {
    return this.runService.practiseTry(userId, dto);
  }

  @Put('texts')
  @ApiOperation({ summary: 'Save or remove a written text' })
  @ApiResponse({ status: 400, description: 'Unknown step or records limit reached' })
  saveText(@CurrentUser('id') userId: string, @Body() dto: SaveTextDto) {
    return this.learningService.saveText(userId, dto);
  }

  @Delete('units/:unit')
  @ApiOperation({ summary: 'Erase all progress and texts of a unit' })
  resetUnit(@CurrentUser('id') userId: string, @Param('unit', ParseIntPipe) unit: number) {
    return this.learningService.resetUnit(userId, unit);
  }
}
