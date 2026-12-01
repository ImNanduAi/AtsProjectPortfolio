import { COMPANY, SHORT, TAGLINE } from '@/lib/brand';
import { listProjects } from '@/lib/projects';
import Showcase from '@/components/Showcase';
import Intro from '@/components/Intro';

export default function Home() {
  return (
    <>
      <Intro />
      <Showcase projects={listProjects()} company={COMPANY} tagline={TAGLINE} short={SHORT} />
    </>
  );
}
