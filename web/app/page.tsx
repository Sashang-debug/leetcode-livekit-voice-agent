import Link from 'next/link';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CodeIcon,
  MicrophoneIcon,
  PlayIcon,
} from '@phosphor-icons/react/dist/ssr';
import { ScrollFilm } from '@/components/app/scroll-film';
import {
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  DisclosureTrigger,
} from '@/components/intent-ui/disclosure-group';
import '@/styles/landing-construction.css';
import '@/styles/landing-film.css';

export default function Home() {
  return (
    <main className="build-landing">
      <header className="build-nav">
        <Link href="/" className="build-brand" aria-label="Ducky home">
          <span aria-hidden="true">🦆</span> ducky<span>.</span>
        </Link>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">The method</a>
          <a href="#questions">Questions</a>
          <Link href="/practice" className="build-nav-cta">
            Enter practice room <ArrowUpRightIcon size={17} weight="bold" />
          </Link>
        </nav>
      </header>

      <section className="build-hero">
        <div className="build-hero-copy">
          <div className="build-eyebrow">
            <span className="build-eyebrow-line" /> A BETTER WAY THROUGH THE STUCK PART
          </div>
          <h1>
            Think it through.
            <br />
            <em>Build it yourself.</em>
          </h1>
          <p className="build-hero-lede">
            A voice mentor for coding practice that sees your editor, helps you find the next step,
            and leaves the answer in your hands.
          </p>
          <div className="build-hero-actions">
            <Link href="/practice" className="build-primary-cta">
              Start practising <ArrowRightIcon size={21} weight="bold" />
            </Link>
            <span>
              Free to try the editor
              <br />
              No account required
            </span>
          </div>
          <div className="build-hero-note">
            <span className="build-note-icon">
              <MicrophoneIcon size={19} weight="bold" />
            </span>
            <span>
              <strong>Talk through the hard part.</strong> Ducky follows your code and gives a
              useful nudge.
            </span>
          </div>
        </div>
      </section>

      <ScrollFilm
        src="/workspace-scroll.mp4"
        poster="/workspace-scroll.jpg"
        number="01"
        title="A little structure. A lot of possibility."
        description="Your problem, your editor, your next breakthrough. Watch your practice space come together."
      />

      <div className="build-ticker" aria-hidden="true">
        <span>THE NEXT USEFUL HINT</span>
        <i /> <span>THE NEXT LINE OF CODE</span>
        <i /> <span>THE NEXT SMALL WIN</span>
        <i /> <span>THE NEXT USEFUL HINT</span>
      </div>

      <section className="build-method" id="how-it-works">
        <div className="build-section-heading">
          <span>01 / THE METHOD</span>
          <h2>
            Everything you need to
            <br />
            <em>keep moving.</em>
          </h2>
          <p>One place to read, write, test, and talk your way through a problem.</p>
        </div>
        <div className="build-method-grid">
          <article>
            <div className="build-method-icon">
              <CodeIcon size={25} weight="regular" />
            </div>
            <span>01 / PICK</span>
            <h3>Start with a real problem.</h3>
            <p>
              Choose from eight JavaScript challenges, from Two Sum to Coin Change. Read the prompt
              and make your first move.
            </p>
          </article>
          <article>
            <div className="build-method-icon">
              <PlayIcon size={24} weight="fill" />
            </div>
            <span>02 / TRY</span>
            <h3>Write code. See what happens.</h3>
            <p>
              Work in a focused editor and run examples without switching tabs. A failing test is
              information you can use.
            </p>
          </article>
          <article>
            <div className="build-method-icon">
              <MicrophoneIcon size={25} weight="regular" />
            </div>
            <span>03 / UNSTICK</span>
            <h3>Ask for the next useful hint.</h3>
            <p>
              Say what you are thinking. Ducky can refer to your code, point to a line, and help you
              work forward.
            </p>
          </article>
        </div>
      </section>

      <ScrollFilm
        src="/duck-scroll.mp4"
        poster="/duck-scroll.jpg"
        number="02"
        title="Meet your thinking partner."
        description="Say the messy idea out loud. Ducky follows your code and helps you find the next useful step."
        variant="companion"
      />

      <section className="build-questions" id="questions">
        <div className="build-section-heading">
          <span>02 / GOOD TO KNOW</span>
          <h2>Before you begin.</h2>
          <p>A few useful details about your practice room.</p>
        </div>
        <DisclosureGroup className="build-faq-list">
          <Disclosure id="solution">
            <DisclosureTrigger>Will Ducky give me the solution?</DisclosureTrigger>
            <DisclosurePanel>
              It is designed to guide you through hints and offer at most one line when you ask.
            </DisclosurePanel>
          </Disclosure>
          <Disclosure id="visibility">
            <DisclosureTrigger>What can Ducky see?</DisclosureTrigger>
            <DisclosurePanel>
              The problem, code in the practice editor, cursor position, and recent test results. It
              does not see other tabs or your desktop.
            </DisclosurePanel>
          </Disclosure>
          <Disclosure id="voice">
            <DisclosureTrigger>Do I have to use voice?</DisclosureTrigger>
            <DisclosurePanel>
              You can write and run tests on your own. A configured LiveKit agent is needed for
              mentor chat and voice.
            </DisclosurePanel>
          </Disclosure>
        </DisclosureGroup>
      </section>

      <footer className="build-footer">
        <Link href="/" className="build-brand">
          <span aria-hidden="true">🦆</span> ducky<span>.</span>
        </Link>
        <p>Practise the part where you get stuck.</p>
        <Link href="/practice">
          Open practice room <ArrowUpRightIcon size={17} weight="bold" />
        </Link>
      </footer>
    </main>
  );
}
