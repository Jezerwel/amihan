// What a page that does not exist shows, in the public site's frame: the seven places to carry on from.
import { SiteShell } from '@/components/SiteShell';
import { byNorthToSouth } from '@/components/places';
import { peso, placePath } from '@/lib/site';

export function NotFoundBody() {
  return (
    <SiteShell>
      <div className="wrap lost">
        <h1>We can&rsquo;t find that page</h1>
        <ul className="lost__list" aria-label="Our places">
          {byNorthToSouth.map((p) => (
            <li key={p.slug}>
              <a href={placePath(p)}>
                <span>{p.name}, {p.location.split(',')[0]}</span>
                <span data-assumed="">{peso(p.pricePerNight)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}
