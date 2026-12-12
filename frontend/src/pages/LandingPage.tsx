import wk from "../../pieces/wk.svg";
import ChessClock from "../components/ChessClock";

const PROJECT_STARTED = new Date("2026-04-14");

function timeSince(date: Date): string {
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (days < 30) return rtf.format(-days, "day");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return rtf.format(-Math.floor(days / 365), "year");
}

interface LandingPageProps {
  onPlay: () => void;
  onLogin?: () => void;
  onPlayWithFriends?: () => void;
  isLoggedIn?: boolean;
}

const heroButton =
  "cursor-pointer rounded-xl px-7 py-3 text-base font-semibold transition-[background-color,transform,box-shadow] duration-100 md:px-9 md:py-4 md:text-lg";

function LandingPage({ onPlay, onLogin, onPlayWithFriends, isLoggedIn = false }: LandingPageProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-page text-fg antialiased">
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-5 md:px-8">
        <nav className="flex shrink-0 items-center justify-between border-b border-fg/10 py-4 md:py-5">
          <a href="/" className="flex items-center gap-2.5 rounded-lg">
            <span className="rounded-lg bg-bone p-0.5 shadow-[0_3px_0_var(--color-teak)]">
              <img src={wk} alt="" className="h-8 w-8 md:h-9 md:w-9" />
            </span>
            <span className="text-2xl leading-none font-extrabold font-stretch-condensed tracking-tight md:text-[1.75rem]">
              Chess
            </span>
          </a>
          <button
            onClick={onLogin}
            className="cursor-pointer rounded-lg bg-brass px-4 py-1.5 text-sm font-bold text-page shadow-[0_3px_0_#9c7633] transition-[background-color,transform,box-shadow] duration-100 hover:translate-y-px hover:bg-[#e2b463] hover:shadow-[0_2px_0_#9c7633] active:translate-y-[3px] active:shadow-none md:px-5 md:py-2 md:text-base"
          >
            Log in
          </button>
        </nav>

        <main className="flex min-h-0 flex-1 flex-col justify-center gap-6 md:grid md:grid-cols-[1fr_1.1fr] md:items-center md:gap-16">
          <div>
            <h1 className="max-w-[11ch] text-[2.75rem] leading-[0.9] font-extrabold font-stretch-condensed tracking-[-0.025em] sm:text-6xl lg:text-[5.75rem]">
              Play chess with a friend.
            </h1>
            <p className="mt-4 max-w-[36ch] text-base leading-relaxed text-fg/75 md:mt-6 md:text-lg">
              Start a room, send your friend the code, and the clock starts the moment they sit down.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-10">
              <button onClick={onPlay} className={`${heroButton} w-full bg-signal text-white shadow-[0_5px_0_var(--color-signal-deep)] hover:translate-y-0.5 hover:bg-signal-bright hover:shadow-[0_3px_0_var(--color-signal-deep)] active:translate-y-[5px] active:shadow-none sm:w-auto md:shadow-[0_6px_0_var(--color-signal-deep)] md:hover:shadow-[0_4px_0_var(--color-signal-deep)] md:active:translate-y-1.5`}>
                Play now
              </button>
              {isLoggedIn && (
                <button onClick={onPlayWithFriends} className={`${heroButton} w-full text-fg ring-1 ring-fg/25 hover:bg-fg/5 sm:w-auto`}>
                  Play with friends
                </button>
              )}
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[min(100%,calc((100dvh-390px)*1.6))] md:max-w-[min(560px,calc((100dvh-200px)*1.6))]">
            <ChessClock />
            <figcaption className="mt-1 grid grid-cols-2 text-center text-sm text-fg/60 md:mt-3">
              <span>You</span>
              <span>Your friend</span>
            </figcaption>
          </figure>
        </main>

        <footer className="shrink-0 py-4 text-center text-xs text-fg/55 md:py-6 md:text-sm">
          Started building {timeSince(PROJECT_STARTED)}
        </footer>
      </div>
    </div>
  );
}

export default LandingPage;
