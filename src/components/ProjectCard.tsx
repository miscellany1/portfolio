import { motion } from "framer-motion";
import type { Project } from "../data/projects";

const ExternalIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
    />
  </svg>
);

const ChevronIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

function Thumbnail({ project, className }: { project: Project; className: string }) {
  if (!project.image) return null;
  return (
    <a
      href={project.demoUrl}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className={`block overflow-hidden ${className}`}
    >
      <img
        src={project.image}
        alt=""
        loading="lazy"
        width={960}
        height={600}
        className="w-full aspect-[16/10] object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
      />
    </a>
  );
}

export default function ProjectCard({
  project,
  index,
  featured = false,
}: {
  project: Project;
  index: number;
  featured?: boolean;
}) {
  const header = (
    <>
      <div className="mb-4">
        {featured && (
          <span className="inline-block mb-3 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-accent-gold/10 text-accent-gold border border-accent-gold/20 rounded-full">
            Featured
          </span>
        )}
        <h3
          className={
            featured
              ? "text-2xl sm:text-3xl font-semibold text-text-primary"
              : "text-xl font-semibold text-text-primary"
          }
        >
          {project.title}
        </h3>
        <p
          className={
            featured
              ? "text-sm sm:text-base text-text-secondary mt-1"
              : "text-sm text-text-secondary mt-1"
          }
        >
          {project.subtitle}
        </p>
      </div>
      <p
        className={
          featured
            ? "text-text-secondary leading-relaxed mb-6 sm:text-lg sm:leading-relaxed"
            : "text-text-secondary leading-relaxed mb-6"
        }
      >
        {project.description}
      </p>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.4, delay: index * 0.15 }}
      className={
        featured
          ? "flex flex-col h-full bg-surface-raised border border-accent-gold/30 rounded-xl p-8 sm:p-10 hover:border-accent-gold/50 transition-all hover:-translate-y-1 shadow-sm hover:shadow-md"
          : "flex flex-col h-full bg-surface-raised border border-border-subtle rounded-xl p-5 sm:p-6 hover:border-accent/30 transition-all hover:-translate-y-1 shadow-sm hover:shadow-md"
      }
    >
      {featured ? (
        <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_42%] lg:gap-10 lg:items-start">
          <div>{header}</div>
          <Thumbnail
            project={project}
            className="order-first lg:order-last mb-6 lg:mb-0 rounded-lg border border-border-subtle shadow-sm"
          />
        </div>
      ) : (
        <>
          <Thumbnail
            project={project}
            className="-mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-5 rounded-t-xl border-b border-border-subtle"
          />
          {header}
        </>
      )}

      <div className={featured ? "sm:flex sm:gap-10 mb-6" : "mb-6"}>
        <div className={featured ? "mb-6 sm:mb-0" : ""}>
          <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3">
            Demonstrated Skills
          </h4>
          <ul className="space-y-1.5">
            {project.skills.map((skill) => (
              <li key={skill} className="flex items-center gap-2 text-sm">
                <svg
                  className="w-4 h-4 text-accent-jade shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-text-primary">{skill}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4
            className={
              featured
                ? "text-xs font-semibold text-text-secondary uppercase tracking-wide mb-3"
                : "sr-only"
            }
          >
            Tech
          </h4>
          <div className={featured ? "flex flex-wrap gap-2" : "flex flex-wrap gap-2 mt-4"}>
            {project.tech.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 text-xs font-medium font-mono bg-surface-overlay text-text-secondary border border-border-subtle rounded-md"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-auto self-start flex flex-wrap items-center gap-3">
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={
            featured
              ? "inline-flex items-center gap-2 px-6 py-3 bg-accent-gold hover:bg-accent-gold-hover text-text-primary text-sm font-medium rounded-lg transition-colors"
              : "inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors"
          }
        >
          {project.linkLabel ?? "View Project"}
          <ExternalIcon />
        </a>
        {project.caseStudyUrl && (
          <a
            href={project.caseStudyUrl}
            className={
              featured
                ? "inline-flex items-center gap-2 px-6 py-3 border border-accent-gold/40 hover:border-accent-gold text-accent-gold text-sm font-medium rounded-lg transition-colors"
                : "inline-flex items-center gap-2 px-5 py-2.5 border border-border-subtle hover:border-accent text-text-secondary hover:text-text-primary text-sm font-medium rounded-lg transition-colors"
            }
          >
            {project.caseStudyLabel ?? "View Process"}
            <ChevronIcon />
          </a>
        )}
      </div>
    </motion.div>
  );
}
