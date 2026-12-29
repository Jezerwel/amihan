import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { site } from '@/lib/site';
import { HOLD_HOURS } from '@/lib/booking/rules';

export const metadata: Metadata = {
  title: 'Cancellation terms | Amihan',
  description: 'How to cancel or move a stay you requested on the Amihan website, and what we refund.',
  alternates: { canonical: '/cancellation' },
  robots: { index: false }, // until the draft is confirmed
};

// DRAFT: the refund amounts and time limits are suggestions the client has not confirmed, and need legal review.
export default function CancellationPage() {
  const email = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <article className="wrap prose">
        <h1>Cancellation terms</h1>
        <p className="prose__draft">Draft: these terms are proposals and are not in force yet. They need Amihan&rsquo;s confirmation and a legal review.</p>
        <p>
          These terms cover stays you request on this website. If you booked on Airbnb or Booking.com, the terms shown there
          apply, so please cancel there.
        </p>

        <h2>Before we accept your request</h2>
        <p>
          You pay nothing when you send a request, and you can withdraw it at no cost. Please email us at {email} with your
          reference. If we do not answer within {HOLD_HOURS} hours, your request expires and the nights are no longer held for you.
        </p>

        <h2>After we accept</h2>
        <p>
          We email you the payment details and hold your nights while we wait for your payment. Please pay within 48 hours. If
          your payment does not arrive in time, we may cancel the stay and free the nights.
        </p>

        <h2>If you need to cancel</h2>
        <p>Please email us with your reference. The time we receive your email, in Philippine time, decides your refund.</p>
        <ul>
          <li>5 days or more before check-in ({site.checkInTime}): we refund everything you paid.</li>
          <li>Later than that, up to check-in: we refund half of what you paid.</li>
          <li>After check-in time, or if you do not arrive: there is no refund.</li>
        </ul>
        <p>If you leave early, we do not refund the nights you do not use.</p>

        <h2>If you need other dates</h2>
        <p>
          Please write to us before you cancel. If the place is free, we will move your stay once at no charge, up to 5 days
          before check-in. If the new nights cost more or less, you pay or we refund the difference.
        </p>

        <h2>If we have to cancel</h2>
        <p>
          We are sorry when this happens. We will refund everything you paid, or move your stay to other dates or another Amihan
          place if you prefer.
        </p>

        <h2>Typhoons and other emergencies</h2>
        <p>
          If a typhoon, an earthquake or a government order means we cannot host you, you can choose a full refund or new dates.
          If the place is open but your flight or ferry is cancelled, please send us the carrier&rsquo;s notice and we will move
          your stay at no charge.
        </p>

        <h2>How we send refunds</h2>
        <p>
          We send your refund to the GCash or bank account you paid from, within 7 days of confirming the cancellation. When a
          stay is cancelled, we delete the ID you sent us within a day.
        </p>
      </article>
    </SiteShell>
  );
}
