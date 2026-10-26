import type { Project } from "@/content/site";

const ROW = "grid grid-cols-[140px_minmax(0,1fr)] items-baseline gap-gutter border-b border-b-sys-rule py-[18px] max-lg:grid-cols-[1fr] max-lg:gap-2";
const VISIT = "grid gap-3.5 border-[1.5px] p-[clamp(24px,3vw,40px)] outline outline-offset-5 transform-[rotate(-1.5deg)] [transition:background_0.3s_ease,color_0.3s_ease]";
const HOST = "leading-none font-semibold tracking-[-0.04em]";

// Role and stack as a typed index; the way out to the live product as a stamp.
export default function Details({ project: p }: { project: Project }) {
  const host = p.url ? new URL(p.url).host : null;
  return (
    <section
      className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start gap-[clamp(32px,5vw,96px)] border-t border-t-sys-rule bg-sys px-page py-[clamp(64px,8vw,120px)] text-sys-ink max-lg:grid-cols-[1fr]"
      data-zone="system"
      aria-label="Role and stack"
      data-section="Role & stack"
    >
      <dl className="grid">
        <div className={ROW}>
          <dt className="mono text-sys-mute">My role</dt>
          <dd className="text-[clamp(22px,2vw,32px)] leading-[1.15] font-medium tracking-[-0.02em]">{p.role}</dd>
        </div>
        <div className={ROW}>
          <dt className="mono text-sys-mute">Built with</dt>
          <dd>
            <ul className="flex flex-wrap gap-2">
              {p.stack.map((t) => (
                <li key={t} className="mono border border-sys-rule px-2.5 py-1.5">
                  {t}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      {host ? (
        <a
          className={`${VISIT} @container border-stamp-ink text-stamp-ink outline-stamp-ink hover:bg-stamp-ink hover:text-sys focus-visible:bg-stamp-ink focus-visible:text-sys focus-visible:outline-2 focus-visible:outline-offset-3`}
          href={p.url!}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="Visit ↗"
          data-magnet
        >
          <span className="mono">Visit the live site</span>
          {/* The address sets on one line, sized to the stamp: --len is its
              length in characters, ~0.56em each at this weight and tracking. */}
          <span
            className={`${HOST} text-[length:min(clamp(28px,3.4vw,56px),100cqi/(var(--len)*0.56))] whitespace-nowrap`}
            style={{ "--len": host.length + 2 } as React.CSSProperties}
          >
            {host} <span aria-hidden="true">↗</span>
          </span>
        </a>
      ) : (
        <p className={`${VISIT} border-sys-rule text-sys-mute outline-sys-rule`} data-static>
          <span className="mono">Not public</span>
          <span className={`${HOST} text-[clamp(22px,2.2vw,34px)] text-sys-ink wrap-anywhere`}>Runs inside bank networks</span>
        </p>
      )}
    </section>
  );
}
