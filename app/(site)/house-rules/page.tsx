import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'House rules | Amihan',
  description: 'What we ask of guests at every Amihan place: arriving, leaving, visitors, quiet hours and care of the place.',
  alternates: { canonical: '/house-rules' },
  robots: { index: false }, // until the draft is confirmed
};

// DRAFT: only the check-in times, the guest limits and the email are confirmed. The urgent phone number is still missing.
export default function HouseRulesPage() {
  return (
    <SiteShell back={{ href: '/', label: 'Home' }}>
      <article className="wrap prose">
        <h1>House rules</h1>
        <p className="prose__draft">Draft: these rules are proposals for Amihan to confirm. A phone number for urgent help is still to be added.</p>
        <p>Thank you for staying with us. These few rules keep each place comfortable for you, your neighbours and the next guest.</p>

        <h2>Arriving and leaving</h2>
        <ul>
          <li>Check-in is from {site.checkInTime}, and you let yourself in. We send the check-in details once your stay is confirmed and paid.</li>
          <li>Check-out is by {site.checkOutTime}. Please lock the door, switch off the lights and air conditioning, and leave the keys where you found them.</li>
          <li>If you would like to arrive early or leave late, please ask us. We will say yes when the place is free.</li>
        </ul>

        <h2>Who can stay</h2>
        <ul>
          <li>Each place has a guest limit, shown on its page. Please keep to the number of guests you gave us, and write to us first if it changes.</li>
          <li>The person who arranges the stay must be 18 or older and stay at the place.</li>
          <li>Day visitors are welcome until 22:00, within the guest limit.</li>
        </ul>

        <h2>During your stay</h2>
        <ul>
          <li>Please keep noise low from 22:00 to 07:00.</li>
          <li>Please do not smoke or vape anywhere indoors, balconies included.</li>
          <li>We cannot host pets. Please ask us about assistance animals.</li>
          <li>Please do not hold parties or events.</li>
          <li>Six of our places are residences in shared buildings. Please follow the building&rsquo;s own rules for the lobby, lifts, pool and parking.</li>
        </ul>

        <h2>Taking care of the place</h2>
        <ul>
          <li>If something breaks or does not work, please tell us soon so that we can put it right.</li>
          <li>We may ask you to pay the repair or replacement cost of damage beyond normal wear.</li>
          <li>Please take your valuables with you when you go out. We cannot be responsible for lost items. If you leave something behind, please write to us and we will look for it.</li>
        </ul>

        <h2>If you need us</h2>
        <p>Please email <a href={`mailto:${site.email}`}>{site.email}</a>. In an emergency, call 911 first.</p>
        <p>If a stay puts people or the place at risk, we may end it without a refund. We will speak with you first when we can.</p>
      </article>
    </SiteShell>
  );
}
