import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  CircleCheck,
  FileText,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { HealthGauge, Mark, healthParts } from "../ui/charts.jsx";
import { percent, profiles, routeCase } from "../lib/model.js";

const steps = ["Your question", "Records", "Answer", "Result"];
const releases = {
  one: ["Release 1", "A person confirms every answer"],
  two: ["Release 2", "Rules answer the simple questions"],
};

export default function Prototype() {
  const [id, setId] = useState(profiles[0].id);
  const [release, setRelease] = useState("one");
  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState(profiles[0].question);
  const [askedForPerson, setAsked] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [outcome, setOutcome] = useState("");
  const [log, setLog] = useState([]);
  const partner = profiles.find((item) => item.id === id);
  const route = routeCase(partner, { askedForPerson });
  const assisted = route.id === "assisted";
  const direct = assisted && release === "two" && !partner.isNew;
  const needsPerson = !direct && step === 2 && !confirmed;
  const parts = {
    open: partner.openShare,
    repeat: partner.repeatShare,
    late: partner.lateShare,
  };
  const record = (text) => setLog((current) => [...current, text]);
  const reset = (next = id, version = release) => {
    setId(next);
    setRelease(version);
    setStep(0);
    setQuestion(profiles.find((item) => item.id === next).question);
    setAsked(false);
    setConfirmed(false);
    setOutcome("");
    setLog([]);
  };
  const person = () => {
    setAsked(true);
    setConfirmed(false);
    setOutcome("");
    setStep(2);
    record("The partner asked for a person");
  };
  const headline = [
    `Hello, ${partner.name}. What do you need to know?`,
    "This is what the records show",
    direct || confirmed
      ? assisted
        ? "Here is the answer"
        : "A person has your case"
      : "Someone is checking this now",
    outcome === "solved"
      ? "Good, this is solved"
      : outcome === "open"
        ? "We are not done yet"
        : "Did this solve it?",
  ][step];
  return (
    <main className="page page--proto">
      <header className="page-head">
        <h1>Statement guide, from both sides</h1>
        <p>
          Choose a situation and follow it as the partner on the left and the
          operator on the right. Local simulation: nothing is sent or saved.
        </p>
      </header>
      <div className="releases-switch" role="group" aria-label="Release">
        {Object.entries(releases).map(([key, [name, text]]) => (
          <button
            type="button"
            key={key}
            aria-pressed={release === key}
            onClick={() => reset(id, key)}
          >
            <b>{name}</b>
            {text}
          </button>
        ))}
      </div>
      <div className="situations" role="group" aria-label="Situation">
        {profiles.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={id === item.id}
            onClick={() => reset(item.id)}
          >
            <b>{item.title}</b>
            {item.hint}
          </button>
        ))}
      </div>
      <div className="proto">
        <section className="portal" aria-label="Partner view">
          <header>
            <span>
              <Mark />
              Partner workspace
            </span>
            <p>
              <i>{partner.name[0]}</i>
              {partner.business}
            </p>
          </header>
          <ol className="portal-steps">
            {steps.map((name, index) => (
              <li
                key={name}
                className={
                  index < step ? "is-done" : index === step ? "is-active" : ""
                }
                aria-current={index === step ? "step" : undefined}
              >
                <i>{index < step ? <Check size={14} /> : index + 1}</i>
                {name}
              </li>
            ))}
          </ol>
          <div className="portal-body">
            <h2>{headline}</h2>
            {step === 0 && (
              <>
                <label className="field">
                  Your question
                  <textarea
                    rows="3"
                    maxLength={300}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                  />
                </label>
                <p className="note">
                  Editing the text does not change the example. The situation
                  above sets the records.
                </p>
                <button
                  type="button"
                  className="button"
                  disabled={question.trim().length < 4}
                  onClick={() => {
                    setStep(1);
                    record("Question received");
                  }}
                >
                  Check my records
                  <ArrowRight size={17} />
                </button>
              </>
            )}
            {step === 1 && (
              <>
                <dl className="statement">
                  {partner.lines.map(([name, value], index) => (
                    <div
                      key={name}
                      className={
                        index === partner.lines.length - 1 ? "is-last" : ""
                      }
                    >
                      <dt>{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setStep(2);
                    record(`Route chosen: ${route.title.toLowerCase()}`);
                    if (direct) record("Rules sent an approved answer");
                  }}
                >
                  See the answer
                  <ArrowRight size={17} />
                </button>
              </>
            )}
            {step === 2 &&
              (needsPerson ? (
                <div className="waiting">
                  <UserRound size={26} />
                  <p>
                    <b>{route.owner}</b>{" "}
                    {assisted
                      ? "is confirming the answer. In this simulation you play that person, on the right."
                      : `takes this one. ${route.why}.`}
                  </p>
                </div>
              ) : (
                <>
                  <blockquote>{partner.answer}</blockquote>
                  {!assisted && (
                    <p className="owner">
                      <UserRound size={18} />
                      {route.owner} owns this case and answers within 8 hours.
                    </p>
                  )}
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      setStep(3);
                      record("Answer read by the partner");
                    }}
                  >
                    Continue
                    <ArrowRight size={17} />
                  </button>
                </>
              ))}
            {step === 3 && !outcome && (
              <div className="actions">
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setOutcome("solved");
                    record("Partner confirmed. The 30-day check starts");
                  }}
                >
                  Yes, it is clear
                </button>
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() => {
                    setOutcome("open");
                    record("Partner still has doubts. Case stays open");
                  }}
                >
                  Not yet
                </button>
              </div>
            )}
            {step === 3 && outcome === "solved" && (
              <p className="result">
                <CircleCheck size={24} />
                {assisted
                  ? "The case counts as solved only if you do not come back with the same question in 30 days."
                  : "The owner keeps the case open until the records agree."}
              </p>
            )}
            {step === 3 && outcome === "open" && (
              <p className="result result--open">
                <HeartHandshake size={24} />
                The case stays open and a person gets everything you already
                told us.
              </p>
            )}
          </div>
          <footer>
            <button type="button" onClick={person} disabled={askedForPerson}>
              <HeartHandshake size={18} />
              {askedForPerson
                ? "A person was asked to help"
                : "Talk to a person"}
            </button>
            <button type="button" onClick={() => reset()}>
              <RotateCcw size={16} />
              Start again
            </button>
          </footer>
        </section>
        <aside className="operator" aria-label="Operator view">
          <h2>Operator workspace</h2>
          <section className="route">
            <small>Suggested route</small>
            <h3>{route.title}</h3>
            <p>
              {route.why}. Owner: {route.owner}.
            </p>
          </section>
          <section className="health">
            <HealthGauge
              score={route.health.score}
              label={route.health.label}
            />
            <div>
              <b>{route.health.label}</b>
              <p>
                {route.health.reason}. {partner.completeCases} complete cases.
              </p>
              {route.health.score !== null && (
                <dl>
                  {healthParts.map((part) => (
                    <div key={part.id}>
                      <dt>{part.name}</dt>
                      <dd>{percent(parts[part.id])}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </section>
          <dl className="facts-dark">
            <div>
              <dt>Partner</dt>
              <dd>
                {partner.segment}, {partner.size}
              </dd>
            </div>
            <div>
              <dt>Policy used</dt>
              <dd>{partner.policy}</dd>
            </div>
            <div>
              <dt>Money at risk</dt>
              <dd>
                {partner.mismatch
                  ? "Yes, records disagree"
                  : "No difference found"}
              </dd>
            </div>
          </dl>
          {needsPerson && (
            <button
              type="button"
              className="button button--gold"
              onClick={() => {
                setConfirmed(true);
                record(
                  assisted
                    ? "Operator confirmed the answer"
                    : `${route.owner} accepted the case`,
                );
              }}
            >
              <ShieldCheck size={17} />
              {assisted ? "Confirm this answer" : "Accept this case"}
            </button>
          )}
          <section className="case-log">
            <h3>
              <FileText size={17} />
              Case record
            </h3>
            {log.length ? (
              <ol>
                {log.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ol>
            ) : (
              <p>The record starts when the partner sends the question.</p>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
