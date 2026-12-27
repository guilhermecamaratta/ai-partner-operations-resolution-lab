import React, { useCallback, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  FileDown,
  FlaskConical,
  Info,
  LayoutList,
  List,
  Maximize2,
  Minimize2,
  NotebookPen,
  Presentation,
  Route,
} from "lucide-react";
import config from "./config.json";
import {
  Drawer,
  SlideFit,
  useActiveInView,
  useFullscreen,
  useHashRoute,
  useSlideControls,
  useStageWidth,
  PointerTip,
  ZoomButton,
} from "./ui/stage.jsx";
import { Mark } from "./ui/charts.jsx";
import { AboutBody, ContextStrip, about } from "./ui/about.jsx";
import { HintProvider } from "./ui/hint.jsx";
import { Slide } from "./deck/Slides.jsx";
import { minutesLabel, slides, sources, totalMinutes } from "./deck/slides.js";
import Explore from "./pages/Explore.jsx";
import Lab from "./pages/Lab.jsx";
import Prototype from "./pages/Prototype.jsx";
import Analyst from "./pages/Analyst.jsx";
import Appendix from "./pages/Appendix.jsx";

export const pdfUrl = `${config.repo}/raw/refs/heads/main/docs/presentation.pdf`;
const modes = [
  ["present", "Present", Presentation],
  ["explore", "Explore", LayoutList],
  ["lab", "Decision lab", FlaskConical],
  ["prototype", "Feature prototype", Route],
  ["analyst", "AI analyst", Bot],
  ["appendix", "Appendix", BookOpen],
];
const aliases = { workflow: "prototype", agent: "analyst", notes: "appendix" };
function parseRoute(hash) {
  const [head, detail] = hash.split("/");
  const mode = aliases[head] || head;
  if (mode === "print") return { mode };
  if (mode !== "present" && modes.some(([id]) => id === mode))
    return { mode, detail };
  return {
    mode: "present",
    index: Math.max(
      0,
      slides.findIndex((slide) => slide.slug === detail),
    ),
  };
}

export const Sources = ({ ids }) => (
  <div className="source-list">
    {ids.map((id) => (
      <article key={id}>
        <small>{sources[id].kind}</small>
        <h3>{sources[id].title}</h3>
        <p>{sources[id].text}</p>
        <p className="source-limit">Limit: {sources[id].limit}</p>
      </article>
    ))}
  </div>
);

function Present({ index, navigate }) {
  const slide = slides[index];
  const [panel, setPanel] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const slot = useRef(null);
  const stage = useRef(null);
  const [fullscreen, toggleFullscreen] = useFullscreen(stage);
  const width = useStageWidth(slot, []);
  const elapsed = slides
    .slice(0, index + 1)
    .reduce((sum, item) => sum + item.minutes, 0);
  const go = useCallback(
    (step) => {
      const next = Math.min(Math.max(index + step, 0), slides.length - 1);
      if (next !== index) navigate(`present/${slides[next].slug}`);
    },
    [index, navigate],
  );
  const controls = useSlideControls({ go, blocked: Boolean(panel) });
  return (
    <main className="present">
      <div className="topline">
        <ContextStrip onOpen={() => setPanel("about")} />
        <button type="button" onClick={() => setPanel("index")}>
          <List size={17} />
          Slide index
        </button>
      </div>
      <div className="stage-slot" ref={slot}>
        <div
          className={`stage ${fullscreen ? "is-fullscreen" : ""} ${zoomed ? "is-zoomed" : ""}`}
          data-scroll={zoomed ? "" : undefined}
          ref={stage}
          {...controls}
          style={!fullscreen && width ? { width } : undefined}
        >
          <SlideFit key={`${slide.slug}-${fullscreen}`} contain={fullscreen}>
            <Slide slide={slide} />
          </SlideFit>
          <div className="stage-dock">
            {fullscreen && (
              <button
                type="button"
                aria-label="Previous slide"
                disabled={index === 0}
                onClick={() => go(-1)}
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <span>
              {slide.number} / {slides.length}
            </span>
            {fullscreen && (
              <button
                type="button"
                aria-label="Next slide"
                disabled={index === slides.length - 1}
                onClick={() => go(1)}
              >
                <ArrowRight size={18} />
              </button>
            )}
            <button
              type="button"
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              onClick={toggleFullscreen}
            >
              {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </div>
        </div>
        <ZoomButton zoomed={zoomed} onToggle={() => setZoomed(!zoomed)} />
      </div>
      <section className="reading" aria-label="Slide text">
        <h1>{slide.title}</h1>
        <ul>
          {slide.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
      <footer className="dock">
        <button type="button" onClick={() => go(-1)} disabled={index === 0}>
          <ArrowLeft size={17} />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === slides.length - 1}
        >
          <span>Next</span>
          <ArrowRight size={17} />
        </button>
        <div className="dock-progress" aria-hidden="true">
          <i style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
        </div>
        <small aria-live="polite">
          Slide {slide.number} of {slides.length}
          <em>
            , {minutesLabel(elapsed)} of {minutesLabel(totalMinutes)}
          </em>
        </small>
        <button type="button" onClick={() => setPanel("notes")}>
          <NotebookPen size={17} />
          <span>Notes</span>
        </button>
        <button type="button" onClick={() => setPanel("sources")}>
          <Info size={17} />
          <span>Sources</span>
        </button>
      </footer>
      <p className="hint-keys">
        <PointerTip />. Use the arrow keys to move between slides.
      </p>
      {panel === "about" && (
        <Drawer
          title={config.shortName}
          kicker={about.segment}
          onClose={() => setPanel("")}
        >
          <AboutBody />
        </Drawer>
      )}
      {panel === "index" && (
        <Drawer
          title="Slide index"
          kicker={`${slides.length} slides, about ${minutesLabel(totalMinutes)}`}
          onClose={() => setPanel("")}
        >
          <ol className="index-list">
            {slides.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className={item === slide ? "is-active" : ""}
                  onClick={() => {
                    navigate(`present/${item.slug}`);
                    setPanel("");
                  }}
                >
                  <i>{item.number}</i>
                  <span>
                    <small>
                      {item.group}, {minutesLabel(item.minutes)}
                    </small>
                    <strong>{item.title}</strong>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Drawer>
      )}
      {panel === "notes" && (
        <Drawer
          title="Speaker notes"
          kicker={`Slide ${slide.number}, ${minutesLabel(slide.minutes)}`}
          onClose={() => setPanel("")}
        >
          <p className="notes-text">{slide.notes}</p>
          <h3 className="notes-title">Say these three things</h3>
          <ul className="notes-points">
            {slide.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </Drawer>
      )}
      {panel === "sources" && (
        <Drawer
          title="Sources"
          kicker={`Slide ${slide.number}, evidence and limits`}
          onClose={() => setPanel("")}
        >
          <Sources ids={slide.sources} />
          <p className="drawer-note">
            All data is synthetic. No real company or person is represented, and
            no commercial result is claimed.
          </p>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
            target="_blank"
            rel="noreferrer"
          >
            Read the full methodology
          </a>
        </Drawer>
      )}
    </main>
  );
}

const Print = () => (
  <main className="print">
    {slides.map((slide) => (
      <section key={slide.slug} className="print-page">
        <SlideFit fixed>
          <Slide slide={slide} />
        </SlideFit>
      </section>
    ))}
  </main>
);

export default function App() {
  const [route, navigate] = useHashRoute(parseRoute);
  const row = useActiveInView(route.mode);
  if (route.mode === "print") return <Print />;
  const Page = {
    explore: Explore,
    lab: Lab,
    prototype: Prototype,
    analyst: Analyst,
    appendix: Appendix,
  }[route.mode];
  return (
    <HintProvider>
      <div className={`app app--${route.mode}`}>
        <header className="topbar">
          <button
            type="button"
            className="brand"
            onClick={() => navigate("present")}
            aria-label="Go to the first slide"
          >
            <Mark />
            <span>
              <strong>{config.shortName}</strong>
              <small>{about.brandLine}</small>
            </span>
          </button>
          <nav aria-label="Main navigation" ref={row}>
            {modes.map(([id, label, Icon]) => (
              <button
                type="button"
                key={id}
                className={route.mode === id ? "is-active" : ""}
                aria-current={route.mode === id ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="pdf-link"
          >
            <FileDown size={17} />
            <span>PDF</span>
          </a>
        </header>
        {route.mode === "present" ? (
          <Present index={route.index} navigate={navigate} />
        ) : (
          <Page navigate={navigate} detail={route.detail} />
        )}
        {route.mode !== "present" && (
          <footer className="page-foot">
            <span>
              Product, design, frontend and backend by Guilherme Camaratta
            </span>
            <span>
              Independent educational study. Synthetic data, no affiliation with
              any company.
            </span>
          </footer>
        )}
      </div>
    </HintProvider>
  );
}
