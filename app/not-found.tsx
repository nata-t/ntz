import TLink from "@/components/transition/TLink";
import IntroRelease from "@/components/motion/IntroRelease";
import s from "./not-found.module.css";

// A request for a file that isn't in the drawer.
export default function NotFound() {
  return (
    <section className={`paper-surface ${s.page}`} data-zone="paper">
      <IntroRelease />
      <div className={s.slip}>
        <p className="mono">Form NTZ-404 · Retrieval slip</p>
        <h1 className={s.title}>No file under that name.</h1>
        <dl className={s.fields}>
          <div>
            <dt className="mono">Requested</dt>
            <dd className="hand">a page that doesn&apos;t exist</dd>
          </div>
          <div>
            <dt className="mono">Status</dt>
            <dd className="hand">not on file</dd>
          </div>
        </dl>
        <span className="stamp" style={{ "--rot": "-8deg" } as React.CSSProperties}>
          Returned
        </span>
        <TLink href="/" className={s.back} data-cursor="Home">
          ← Back to the drawer
        </TLink>
      </div>
    </section>
  );
}
