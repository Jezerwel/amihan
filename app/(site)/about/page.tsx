import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { directChannelOn, site } from '@/lib/site';
import { HOLD_HOURS } from '@/lib/booking/rules';

export const metadata: Metadata = {
  title: 'About | Amihan',
  description: 'Amihan runs seven places to stay in the Philippines: a beach resort in Antique and six condo residences.',
  alternates: { canonical: '/about' },
  robots: { index: false }, // until the draft is confirmed
};

// DRAFT: still missing who runs Amihan, how it began, and its registered business name. Never fill these by guessing.
export default function AboutPage() {
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <article className="wrap prose">
        <p className="prose__draft">Draft: the story of who runs Amihan and how it began, and its business registration, are still to be added.</p>
        <h1>About Amihan</h1>
        <p>
          {site.name} runs seven places to stay in the Philippines: a beach resort in Antique and six condo residences in
          Pampanga, Quezon City, Metro Manila near NAIA, Iloilo City, Boracay and Davao City.
        </p>
        <p>Amihan is the Filipino word for the cool northeast wind that arrives toward the end of the year.</p>
        <p>
          {directChannelOn
            ? `When you send us a request, a person on our team reads it and replies within ${HOLD_HOURS} hours. You pay nothing until we accept. If you prefer to book on Airbnb, you will find us there too.`
            : 'Every Amihan place is listed on Airbnb. You book, pay and message us there.'}
        </p>
        <p>We look forward to welcoming you.</p>
        <p><a href="/#places">See all places</a></p>
      </article>
    </SiteShell>
  );
}
