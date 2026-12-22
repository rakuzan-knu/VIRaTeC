import { Link } from '@/shared/ui/localized-link';
import { buildProjectPath } from '@/shared/config/routes';
import { CardLinkLabel } from '@/shared/ui/card-link-label';
import { MediaPlaceholder } from '@/shared/ui/media-placeholder';
import { getProjectFaculties, getProjectYear, useProjectLabels } from '../lib/format';
import { getProjectCover } from '../lib/cover';
import type { Project } from '../model/types';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const labels = useProjectLabels();
  const faculties = getProjectFaculties(project, labels.faculty);
  const meta = [
    { label: labels.faculties, value: faculties },
    { label: labels.year, value: String(getProjectYear(project)) },
  ].filter((row) => row.value.length > 0);

  return (
    <article className="group/card relative flex h-full flex-col gap-4 rounded-[28px] border border-white/10 bg-white/[0.035] px-5 pt-5 pb-7 transition-colors duration-200 hover:border-white/22 hover:bg-white/[0.06] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-viratec-lime">
      <MediaPlaceholder
        src={getProjectCover(project)}
        alt={project.coverAlt}
        focus={project.coverFocus}
        className="h-[160px] rounded-2xl lg:h-[190px] lg:rounded-[18px]"
      />
      <div className="flex flex-col gap-3 px-2">
        <h3 className="font-display text-xl leading-[26px] font-medium tracking-[-0.02em] text-white lg:text-2xl lg:leading-[30px]">
          <Link
            to={buildProjectPath(project.id)}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-[15px] leading-[22px] text-viratec-muted">
          {project.description}
        </p>
        <dl className="flex flex-col gap-3 text-[13px] text-viratec-subtle">
          {meta.map((row) => (
            <div key={row.label} className="flex gap-2">
              <dt className="w-[66px] shrink-0 font-medium">{row.label}</dt>
              <dd className="leading-[19px]">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <CardLinkLabel
        label={labels.viewProject}
        className="mt-auto pt-1 ps-2 text-[15px] font-medium text-viratec-cyan"
      />
    </article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="skeleton-shimmer flex h-[440px] flex-col gap-4 rounded-[28px] border border-white/8 bg-white/4 px-5 pt-5 pb-7"
    >
      <span className="h-[160px] rounded-2xl bg-white/8 lg:h-[190px]" />
      <span className="mx-2 h-6 w-3/4 rounded bg-white/8" />
      <span className="mx-2 h-4 w-full rounded bg-white/6" />
      <span className="mx-2 h-4 w-2/3 rounded bg-white/6" />
    </div>
  );
}
