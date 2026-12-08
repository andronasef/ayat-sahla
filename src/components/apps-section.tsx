import { headers } from "next/headers";
import { appsFor, detectPlatform, type StoreLink } from "@/lib/apps";

function StoreButton({ link }: { link: StoreLink }) {
  const isApple = link.store === "app-store";
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-2 rounded-xl bg-ink text-white px-3.5 h-11 hover:bg-ink/90 transition"
    >
      {isApple ? (
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d="M16.37 12.6c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.68 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.65-.39 6.58 1.1 8.73.73 1.05 1.6 2.23 2.73 2.19 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.32-3.48zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.55 1.3-.56.64-1.05 1.67-.92 2.66.97.08 1.96-.49 2.57-1.2z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path d="M4 2.6v18.8c0 .3.3.5.6.3L14.5 12 4.6 2.3c-.3-.2-.6 0-.6.3z" fill="#34a466" />
          <path d="M17.7 8.8 14.5 12l3.2 3.2 3.6-2.1c.6-.4.6-1.3 0-1.7z" fill="#ffc53d" />
          <path d="M4.6 2.3 14.5 12l3.2-3.2L5.6 1.9c-.4-.2-.8 0-1 .4z" fill="#2f80d8" />
          <path d="M14.5 12 4.6 21.7c.2.4.6.6 1 .4l12.1-6.9z" fill="#f26b4f" />
        </svg>
      )}
      <span className="flex flex-col leading-none text-start" dir="ltr">
        <span className="text-[10px] opacity-75">{isApple ? "Download on the" : "GET IT ON"}</span>
        <span className="text-sm font-semibold">{isApple ? "App Store" : "Google Play"}</span>
      </span>
    </a>
  );
}

/** "تطبيقاتنا": our other apps, with only the store buttons that fit the visitor's phone. */
export async function AppsSection() {
  const platform = detectPlatform((await headers()).get("user-agent"));
  const apps = appsFor(platform);
  if (apps.length === 0) return null;
  return (
    <section className="mt-16" aria-labelledby="apps-title">
      <div className="flex items-baseline gap-3 mb-5">
        <h2 id="apps-title" className="text-3xl font-extrabold">تطبيقاتنا</h2>
        <span className="text-muted">لو حبيت آيات سهلة، هتحب دول كمان</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {apps.map(({ app, links }) => (
          <div key={app.id} className="card p-5 flex items-center gap-4">
            <img src={app.icon} alt="" width={72} height={72} className="size-18 rounded-2xl border border-line shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="text-2xl font-extrabold">{app.name}</h3>
              <p className="text-muted text-[15px] leading-relaxed mb-3">{app.tagline}</p>
              <div className="flex flex-wrap gap-2">
                {links.map((l) => (
                  <StoreButton key={l.store} link={l} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
