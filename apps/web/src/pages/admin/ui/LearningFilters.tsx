import {
  FacultyDivision,
  PROFILE_DETAIL_LIMITS,
  StudyLevel,
  type AdminLearningFilters,
} from '@viratec/contracts';
import { useAccountLabels } from '@/entities/session';
import { Select } from '@/shared/ui/Select';
import { useLearningReportMessages } from '../model/learningMessages';

const { studyYearMin, studyYearMax } = PROFILE_DETAIL_LIMITS;
const YEARS = Array.from(
  { length: studyYearMax - studyYearMin + 1 },
  (_, index) => studyYearMin + index,
);

interface LearningFiltersProps {
  filters: AdminLearningFilters;
  onChange: (patch: AdminLearningFilters) => void;
}

export function LearningFilters({ filters, onChange }: LearningFiltersProps) {
  const t = useLearningReportMessages();
  const labels = useAccountLabels();
  const all = { value: '', label: t.all };

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Select
        label={t.faculty}
        value={filters.faculty ?? ''}
        onChange={(event) =>
          onChange({
            faculty: Object.values(FacultyDivision).find((v) => v === event.target.value),
          })
        }
        options={[
          all,
          ...Object.values(FacultyDivision).map((value) => ({
            value,
            label: labels.faculty[value],
          })),
        ]}
      />
      <Select
        label={t.year}
        value={String(filters.studyYear ?? '')}
        onChange={(event) => onChange({ studyYear: Number(event.target.value) || undefined })}
        options={[
          all,
          ...YEARS.map((year) => ({ value: String(year), label: labels.studyYear(year) })),
        ]}
      />
      <Select
        label={t.level}
        value={filters.studyLevel ?? ''}
        onChange={(event) =>
          onChange({ studyLevel: Object.values(StudyLevel).find((v) => v === event.target.value) })
        }
        options={[
          all,
          ...Object.values(StudyLevel).map((value) => ({ value, label: labels.studyLevel[value] })),
        ]}
      />
    </div>
  );
}
