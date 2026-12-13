import { connection } from 'next/server';
import { FeedRow, PaymentForm, StaffList, SyncButton } from '@/components/dashboard/SettingsForms';
import { PageHead, SectionHead } from '@/components/dashboard/parts';
import { destinations } from '@/lib/site';
import { siteUrl } from '@/lib/server/mail';
import { requireStaff } from '@/lib/server/staff';
import { settingsData } from '@/lib/server/dashboard';

const help = 'text-muted-foreground max-w-prose text-sm';

export default async function SettingsPage() {
  await connection();
  const me = await requireStaff();
  const data = await settingsData();
  return (
    <div className="flex flex-col gap-8">
      <PageHead title="Settings" lead="Calendar links, the payment message and who can sign in." />

      <section className="flex flex-col gap-3" aria-labelledby="h-cal">
        <SectionHead id="h-cal" title="Calendars" action={<SyncButton />} />
        <p className={help}>
          Paste each place&rsquo;s calendar export link from Airbnb and Booking.com; we read them every 15 minutes. Then add
          the place&rsquo;s Amihan link to Airbnb and Booking.com as an imported calendar, so they block the nights guests ask
          for here.
        </p>
        <div className="grid items-start gap-3 xl:grid-cols-2">
          {destinations.map((p) => {
            const f = data.feeds.find((x) => x.destination === p.slug);
            return (
              <FeedRow key={p.slug} slug={p.slug} label={`${p.name}, ${p.location}`}
                airbnb={f?.airbnb_ical_url ?? ''} bookingCom={f?.booking_com_ical_url ?? ''}
                exportUrl={`${siteUrl()}/api/ical/${p.slug}/${f?.export_token ?? ''}.ics`}
                lastSynced={f?.last_synced_at ?? null} error={f?.last_sync_error ?? null} />
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="h-pay">
        <SectionHead id="h-pay" title="Payment message" />
        <p className={help}>Each acceptance starts from this message. You can change it before you send it.</p>
        <PaymentForm initial={data.paymentMessage} />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="h-staff">
        <SectionHead id="h-staff" title="Staff" count={data.staff.length} />
        <p className={help}>Everyone here can sign in and do everything in the Dashboard.</p>
        <StaffList staff={data.staff.map((s) => ({ userId: s.user_id, email: s.email }))} me={me.userId} />
      </section>
    </div>
  );
}
