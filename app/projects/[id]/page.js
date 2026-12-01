import { getProject, listProjects } from '@/lib/projects';
import { COMPANY } from '@/lib/brand';
import StandaloneProject from '@/components/StandaloneProject';
import NotFound from '@/app/not-found';

export const dynamicParams = false; // only the projects that exist; anything else is a 404

export function generateStaticParams() {
  const all = listProjects();
  return all.length ? all.map((p) => ({ id: p.id })) : [{ id: '_none' }];
}
export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = getProject(id);
  return { title: p ? p.name : 'Project not found' };
}
export default async function ProjectPage({ params }) {
  const { id } = await params;
  const p = getProject(id);
  if (!p) return <NotFound />;
  return <StandaloneProject project={p} company={COMPANY} />;
}
