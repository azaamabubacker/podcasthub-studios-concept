import { ArrowUpRight, PlayCircle, TrendingUp, Users } from 'lucide-react';

// Real figures from PodcastHub's own case study (podcasthub.ae/services)
export default function SocialProof() {
  return (
    <aside
      aria-labelledby="proof-title"
      className="reveal-3d mt-16 overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white sm:p-10"
    >
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Case study</p>
          <h3 id="proof-title" className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Recorded at PodcastHub: Gulf News
          </h3>
          <p className="mt-3 text-white/80">
            A news brand&apos;s interview show, produced in our studios, from multi-camera recording to the final edit.
          </p>
          <a
            href="https://podcasthub.ae/services"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark transition hover:-translate-y-0.5"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            See the case study
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <dl className="grid grid-cols-2 gap-4 sm:gap-6">
          <Stat icon={<Users className="h-5 w-5" />} value="468K" label="Subscribers" />
          <Stat icon={<TrendingUp className="h-5 w-5" />} value="+20K" label="Avg views / episode" />
        </dl>
      </div>
    </aside>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 backdrop-blur sm:p-5">
      <span className="text-white/70">{icon}</span>
      <dd className="mt-2 font-display text-3xl font-extrabold">{value}</dd>
      <dt className="text-sm text-white/75">{label}</dt>
    </div>
  );
}
