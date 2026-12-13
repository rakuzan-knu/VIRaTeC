import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PublicCacheInterceptor } from '../common/interceptors/public-cache.interceptor';
import { UNITS } from './content';
import { publicStop } from './public-content';

@ApiTags('Learning')
@Controller('learning/units')
export class LearningContentController {
  @Get(':unit')
  @UseInterceptors(PublicCacheInterceptor)
  @ApiOperation({ summary: 'Tasks of a unit without answers' })
  @ApiResponse({ status: 404, description: 'Unknown unit' })
  unit(@Param('unit', ParseIntPipe) unit: number) {
    const stops = UNITS[unit];
    if (!stops) throw new NotFoundException(`Unit ${unit} not found`);
    return stops.map(publicStop);
  }
}
