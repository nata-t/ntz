import TLink from "@/components/transition/TLink";
import IntroRelease from "@/components/motion/IntroRelease";

const FIELD = "grid grid-cols-[110px_1fr] items-end gap-3 border-b border-b-rule py-2.5";

// A request for a file that isn't in the drawer.
export default function NotFound() {
  return (
    <section
      className="paper-surface grid min-h-svh place-items-center px-page pt-[calc(var(--spacing-nav)+32px)] pb-16"
      data-zone="paper"
    >
      <IntroRelease />
      <div className="grid w-[min(100%,560px)] gap-6 border border-ink p-[clamp(24px,4vw,48px)]">
        <p className="mono border-b border-b-rule pb-3 text-ink-2">Form NTZ-404 · Retrieval slip</p>
        <h1 className="text-[clamp(36px,5vw,64px)] leading-[0.95] font-semibold tracking-[-0.045em]">No file under that name.</h1>
        <dl className="grid">
          <div className={FIELD}>
            <dt className="mono pb-1 text-ink-2">Requested</dt>
            <dd className="hand text-[26px] leading-none">a page that doesn&apos;t exist</dd>
          </div>
          <div className={FIELD}>
            <dt className="mono pb-1 text-ink-2">Status</dt>
            <dd className="hand text-[26px] leading-none">not on file</dd>
          </div>
        </dl>
        <span className="stamp" style={{ "--rot": "-8deg" } as React.CSSProperties}>
          Returned
        </span>
        <TLink href="/" className="justify-self-start border-b-[1.5px] pb-0.5 font-semibold" data-cursor="Home">
          ← Back to the drawer
        </TLink>
      </div>
    </section>
  );
}
