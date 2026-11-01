import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { nextProject, projectBySlug, projectIndex, projects } from "@/content/site";
import CaseHeader from "@/components/case/CaseHeader";
import BeforeAfter from "@/components/case/BeforeAfter";
import Facts from "@/components/case/Facts";
import Screens from "@/components/case/Screens";
import Diagram from "@/components/case/Diagram";
import Details from "@/components/case/Details";
import NextFile from "@/components/case/NextFile";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: `${p.title} — Natnael Tadele`, description: p.summary },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projectBySlug(slug);
  if (!project) notFound();
  const index = projectIndex(slug);

  return (
    <article>
      <CaseHeader project={project} index={index} />
      <BeforeAfter project={project} />
      <Facts project={project} />
      <Screens project={project} next="The shape of the system" />
      <Diagram project={project} />
      <Details project={project} />
      <NextFile project={nextProject(slug)} index={(index + 1) % projects.length} />
    </article>
  );
}
