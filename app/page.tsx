import SiteHeader from '@/components/SiteHeader';
import Hero from '@/components/Hero';
import StudioExplorer from '@/components/StudioExplorer';
import AiAssistant from '@/components/AiAssistant';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <StudioExplorer />
      </main>
      <footer className="border-t border-ink/5 py-8 pb-24 text-center text-sm text-muted sm:pb-8">
        Concept redesign of the PodcastHub studios section by Azaam Abubacker · Not the live site
      </footer>
      <AiAssistant />
    </>
  );
}
