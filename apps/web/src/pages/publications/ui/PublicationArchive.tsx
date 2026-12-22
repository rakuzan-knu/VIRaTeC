import { ChevronDown } from 'lucide-react';
import type { Publication } from '@/entities/publication';
import { buildPublicationPath } from '@/shared/config/routes';
import { Link } from '@/shared/ui/localized-link';

interface PublicationArchiveProps {
  title: string;
  publications: Publication[];
}

export function PublicationArchive({ title, publications }: PublicationArchiveProps) {
  const years = [...new Set(publications.map((publication) => publication.year))].sort(
    (a, b) => b - a,
  );

  return (
    <details className="group rounded-[20px] border border-white/10 bg-white/4">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-[20px] px-5 py-4 text-[15px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-cyan lg:px-8 [&::-webkit-details-marker]:hidden">
        <span>
          {title} · {publications.length}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-viratec-muted transition-transform duration-150 ease-out group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="flex flex-col gap-6 border-t border-white/10 px-5 py-6 lg:px-8">
        {years.map((year) => (
          <section key={year} className="flex flex-col gap-2 md:flex-row md:gap-8">
            <h2 className="w-14 shrink-0 py-1 font-display text-lg leading-6 text-viratec-muted">
              {year}
            </h2>
            <ul className="flex min-w-0 flex-col gap-1">
              {publications
                .filter((publication) => publication.year === year)
                .map((publication) => (
                  <li key={publication.slug}>
                    <Link
                      to={buildPublicationPath(publication.slug)}
                      className="inline-block min-h-6 rounded-sm py-1 text-[15px] leading-6 text-viratec-light/72 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-cyan"
                    >
                      {publication.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </details>
  );
}
