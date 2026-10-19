import type { Project } from "@/content/site";
import s from "./details.module.css";

// Role and stack as a typed index; the way out to the live product as a stamp.
export default function Details({ project: p }: { project: Project }) {
  const host = p.url ? new URL(p.url).host : null;
  return (
    <section className={s.details} data-zone="system" aria-label="Role and stack" data-section="Role & stack">
      <dl className={s.index}>
        <div className={s.row}>
          <dt className="mono">My role</dt>
          <dd className={s.role}>{p.role}</dd>
        </div>
        <div className={s.row}>
          <dt className="mono">Built with</dt>
          <dd>
            <ul className={s.stack}>
              {p.stack.map((t) => (
                <li key={t} className="mono">
                  {t}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      {host ? (
        <a className={s.visit} href={p.url!} target="_blank" rel="noopener noreferrer" data-cursor="Visit ↗" data-magnet>
          <span className="mono">Visit the live site</span>
          <span className={s.host} style={{ "--len": host.length + 2 } as React.CSSProperties}>
            {host} <span aria-hidden="true">↗</span>
          </span>
        </a>
      ) : (
        <p className={s.visit} data-static>
          <span className="mono">Not public</span>
          <span className={s.host}>Runs inside bank networks</span>
        </p>
      )}
    </section>
  );
}
