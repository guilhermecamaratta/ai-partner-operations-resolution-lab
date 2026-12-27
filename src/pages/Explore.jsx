import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SlideFit, Tabs } from "../ui/stage.jsx";
import { Slide } from "../deck/Slides.jsx";
import { groups, minutesLabel, slides } from "../deck/slides.js";
import { Sources } from "../App.jsx";

export default function Explore({ navigate }) {
  const [group, setGroup] = useState(groups[0]);
  return (
    <main className="page">
      <header className="page-head">
        <h1>Read the story at your own pace</h1>
        <p>
          Every slide with its conclusion, the points behind it and its sources.
        </p>
      </header>
      <Tabs
        items={groups.map((name) => [name, name])}
        value={group}
        onChange={setGroup}
        label="Sections"
      />
      <div className="explore">
        {slides
          .filter((slide) => slide.group === group)
          .map((slide) => (
            <article key={slide.slug} className="card">
              <button
                type="button"
                className="explore-stage"
                aria-label={`Present slide ${slide.number}`}
                onClick={() => navigate(`present/${slide.slug}`)}
              >
                <SlideFit>
                  <Slide slide={slide} />
                </SlideFit>
              </button>
              <div className="explore-copy">
                <small>
                  Slide {slide.number} of {slides.length},{" "}
                  {minutesLabel(slide.minutes)}
                </small>
                <h2>{slide.title}</h2>
                <ul>
                  {slide.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="actions">
                  <button
                    type="button"
                    className="button"
                    onClick={() => navigate(`present/${slide.slug}`)}
                  >
                    Present slide
                    <ArrowRight size={16} />
                  </button>
                </div>
                <details>
                  <summary>Sources</summary>
                  <Sources ids={slide.sources} />
                </details>
              </div>
            </article>
          ))}
      </div>
    </main>
  );
}
