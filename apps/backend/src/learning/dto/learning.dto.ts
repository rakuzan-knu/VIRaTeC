import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  FacultyDivision,
  LEARNING_STEP_ID,
  LEARNING_TEXT_MAX,
  LEARNING_UNIT_COUNT,
  PROFILE_DETAIL_LIMITS,
  StudyLevel,
} from '@viratec/contracts';

const LAST_UNIT = LEARNING_UNIT_COUNT - 1;

export class TryStepDto {
  @ApiProperty({ example: 'u2-april-total' })
  @Matches(LEARNING_STEP_ID)
  stepId!: string;

  @ApiProperty({ description: 'What the learner picked, see LearningResponseSchema' })
  @IsObject()
  response!: Record<string, unknown>;
}

export class AnswerStepDto extends TryStepDto {
  @ApiProperty({ example: '2026-12-12', description: 'Local date of the learner' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  day!: string;
}

export class PracticeAnswerDto extends TryStepDto {
  @ApiProperty({ description: 'The question is being repeated in the same run' })
  @IsBoolean()
  retry!: boolean;
}

export class SaveTextDto {
  @ApiProperty({ example: 'u1-brief' })
  @Matches(LEARNING_STEP_ID)
  stepId!: string;

  @ApiProperty({ minimum: 0, maximum: LAST_UNIT })
  @IsInt()
  @Min(0)
  @Max(LAST_UNIT)
  unit!: number;

  @ApiProperty({ description: 'An empty string removes the text' })
  @IsString()
  @MaxLength(LEARNING_TEXT_MAX)
  body!: string;
}

export class LearnerFilterQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ enum: FacultyDivision })
  @IsOptional()
  @IsEnum(FacultyDivision)
  faculty?: FacultyDivision;

  @ApiPropertyOptional({ enum: StudyLevel })
  @IsOptional()
  @IsEnum(StudyLevel)
  studyLevel?: StudyLevel;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(PROFILE_DETAIL_LIMITS.studyYearMin)
  @Max(PROFILE_DETAIL_LIMITS.studyYearMax)
  studyYear?: number;
}

export class ListLearnersQueryDto extends LearnerFilterQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  page?: number;
}
