import { motion } from "framer-motion";
import type { Project } from "../data/projects";

const PlayIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" />
  </svg>
);

const ArrowIcon = () => (
  <svg className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
  </svg>
);

export default function ProjectCard({
  project,
  index,
  featured = false,
  reverse = false,
}: {
  project: Project;
  index: number;
  featured?: boolean;
  reverse?: boolean;
}) {
  const playUrl = `/play/${project.slug}`;

  const image = project.image && (
    <a
      href={playUrl}
      tabIndex={-1}
      aria-hidden="true"
      className={
        "relative block overflow-hidden bg-surface-overlay " +
        (featured
          ? "rounded-xl border border-border-subtle shadow-sm"
          : "rounded-t-2xl border-b border-border-subtle")
      }
    >
      <img
        src={project.image}
        alt=""
        loading="lazy"
        width={960}
        height={600}
        className="w-full aspect-[16/10] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        style={{ viewTransitionName: `shot-${project.slug}` }}
      />
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/25 transition-colors duration-300">
        <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white/95 text-text-primary shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
          <PlayIcon />
        </span>
      </span>
    </a>
  );

  const body = (
    <div className={featured ? "flex flex-col justify-center" : "flex flex-col flex-1 p-6"}>
      {featured && (
        <span className="self-start mb-4 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest bg-accent-gold/10 text-accent-gold border border-accent-gold/25 rounded-full">
          Featured
        </span>
      )}
      <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">
        {project.subtitle}
      </p>
      <h3
        className={
          featured
            ? "font-serif text-3xl sm:text-4xl text-text-primary mb-4"
            : "font-serif text-2xl text-text-primary mb-3"
        }
        style={{ viewTransitionName: `title-${project.slug}` }}
      >
        {project.title}
      </h3>
      <p
        className={
          featured
            ? "text-text-secondary leading-relaxed sm:text-lg mb-5"
            : "text-text-secondary leading-relaxed mb-5"
        }
      >
        {project.hook}
      </p>
      <p className="text-xs font-mono text-text-secondary/80 mb-6">
        {project.tech.join("  ·  ")}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-3">
        <a
          href={playUrl}
          className="group/btn inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg shadow-sm hover:shadow transition-all"
        >
          <PlayIcon />
          {project.linkLabel ?? "Open Project"}
        </a>
        {project.caseStudyUrl && (
          <a
            href={project.caseStudyUrl}
            className="group/btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg text-text-primary border border-border-subtle hover:border-text-primary/40 bg-surface-raised transition-all"
          >
            {project.caseStudyLabel ?? "Case Study"}
            <ArrowIcon />
          </a>
        )}
      </div>
      {project.extraUrl && (
        <a
          href={project.extraUrl}
          className="group/btn mt-5 self-start inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-hover"
        >
          <span className="px-1.5 py-0.5 rounded bg-accent/10 text-[10px] font-semibold uppercase tracking-wider">Before &amp; After</span>
          {project.extraLabel?.replace(/^New: /, "")}
          <ArrowIcon />
        </a>
      )}
    </div>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: featured ? 0 : (index % 3) * 0.08 }}
      className={
        featured
          ? "group grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center bg-surface-raised border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-accent-gold/40 transition-all duration-300"
          : "group flex flex-col h-full bg-surface-raised border border-border-subtle rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-accent/30 transition-all duration-300"
      }
    >
      {featured ? (
        <>
          <div className={reverse ? "lg:order-last" : ""}>{image}</div>
          {body}
        </>
      ) : (
        <>
          {image}
          {body}
        </>
      )}
    </motion.article>
  );
}
