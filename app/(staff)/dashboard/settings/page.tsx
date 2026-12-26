import { connection } from 'next/server';
import { FeedRow, PaymentForm, StaffList, SyncButton } from '@/components/dashboard/SettingsForms';
import { PageHead, SectionHead } from '@/components/dashboard/parts';
import { whereOf } from '@/components/places';
import { Card } from '@/components/ui/card';
import { destinations } from '@/lib/site';
import { siteUrl } from '@/lib/server/mail';
import { requireStaff } from '@/lib/server/staff';
import { settingsData } from '@/lib/server/dashboard';

export default async function SettingsPage() {
  await connection();
  const me = await requireStaff();
  const data = await settingsData();
  return (
    <div className="flex flex-col gap-8">
      <PageHead title="Settings" />

      <section className="flex flex-col gap-3" aria-labelledby="h-cal">
        <SectionHead id="h-cal" title="Calendars" action={<SyncButton />} />
        <Card className="gap-0 divide-y overflow-hidden py-0">
          {destinations.map((p) => {
            const f = data.feeds.find((x) => x.destination === p.slug);
            return (
              <FeedRow key={p.slug} slug={p.slug} label={`${p.name}, ${whereOf(p)}`}
                airbnb={f?.airbnb_ical_url ?? ''} bookingCom={f?.booking_com_ical_url ?? ''}
                exportUrl={`${siteUrl()}/api/ical/${p.slug}/${f?.export_token ?? ''}.ics`}
                lastSynced={f?.last_synced_at ?? null} error={f?.last_sync_error ?? null} />
            );
          })}
        </Card>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="h-pay">
        <SectionHead id="h-pay" title="Payment message" />
        <PaymentForm initial={data.paymentMessage} labelledBy="h-pay" />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="h-staff">
        <SectionHead id="h-staff" title="Staff" />
        <StaffList staff={data.staff.map((s) => ({ userId: s.user_id, email: s.email }))} me={me.userId} />
      </section>
    </div>
  );
}
