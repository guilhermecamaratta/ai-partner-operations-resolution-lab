# Partner Operations Lab — Product Business Case

**Corporate wellness marketplace.** How can gyms and studios get faster answers, so they stay and grow on the platform?

**[Open the live app](https://guilhermecamaratta.github.io/Product_Business-Case_Partner_operations_lab/)** | **[Download the presentation (PDF)](https://github.com/guilhermecamaratta/Product_Business-Case_Partner_operations_lab/raw/refs/heads/main/docs/presentation.pdf)** | [Screenshots](#screenshots) | [AI analyst](#the-ai-analyst) | [Run locally](#run-locally)

![The first slide of the presentation](docs/screenshots/presentation.jpg)

A personal product study by **Guilherme Camaratta**. It takes one business problem from diagnosis to a decision, with an interactive presentation, working calculators, a product prototype and an AI analyst that can only read and calculate.

> **Educational study.** All data is synthetic. All companies, people and situations are fictional. There is no link to any real organization, and no commercial result is claimed.

## About the project

**The company.** A fictional marketplace with three sides. Companies pay for a wellness benefit, their employees choose where to exercise, and gyms, studios and wellness spaces receive the visits and are paid for them.

| Who takes part                        | Role                                                         |
| ------------------------------------- | ------------------------------------------------------------ |
| **Companies and HR**                  | Offer the wellness benefit to their teams                    |
| **Employees**                         | Choose a gym or a class and check in                         |
| **Gyms, studios and wellness spaces** | The partners in this study. They receive visits and payments |
| **Partner support**                   | Answers the partners' questions                              |

**The problem.** Every partner question follows the same route. Simple questions about payments and prices wait behind serious ones, and many new gyms and studios leave in the first weeks.

**What the study does.** It shows where new partners stop, ranks five features and designs the first one: a guide that explains each payment statement, with a person always one step away.

**The question.** A corporate wellness marketplace answers every question from gyms and studios in the same way. Simple questions wait behind serious ones, and new gyms leave early. How can they get faster answers without losing access to a person?

**The recommendation.** Start with a guide that explains to each gym or studio how its payment was calculated. Rules choose the route, a person confirms every answer in the first release, and each later release needs evidence from the one before.

Words used in the study:

- **Partner:** A gym, a studio or another wellness space on the platform.
- **Check-in:** An employee's visit, confirmed by the partner.
- **Payment statement:** The list of visits and fees behind each payment.
- **Repeat contact:** The partner asks again about the same topic.

## What is in the app

The app is open to everyone. No login, password or key is needed. It works on a computer and on a phone.

- **Present:** 12 slides with a floating page control, notes, sources and an index.
- **Explore:** the story by section.
- **Decision lab:** program value, support capacity and a pilot gate, plus a searchable glossary.
- **Feature prototype:** five situations seen by a gym owner and by the support team at the same time.
- **AI analyst:** questions answered with the study's own calculations.
- **Appendix:** twelve cards with data, rules and assumptions.

Point at a bar, a row, a card or a step to open a detail card with the numbers and the calculation behind it. The same cards open with the Tab key, or with a tap on a phone.

## Screenshots

### The partner journey

Where new gyms and studios stop, and the three moments that matter.

![The partner journey](docs/screenshots/diagnosis.jpg)

### Explore

The story by section, with sources.

![Explore](docs/screenshots/overview.jpg)

### Decision lab

Move an assumption and see return, payback and the lowest point.

![Decision lab](docs/screenshots/decision-lab.jpg)

### Feature prototype

The gym owner on the left, the support team on the right, the same case in both.

![Feature prototype](docs/screenshots/workflow.jpg)

### AI analyst

This screenshot shows guided mode, which does not call an AI model.

![The analyst with an answer and its evidence](docs/screenshots/ai-analyst.jpg)

## What I built

I worked alone on the product strategy, the interface, the frontend, the backend, the data generator, the models, the tests and the documentation.

- Synthetic support cases on five topics and a cohort of new partners
- Routing rules that check access, money and record age before any score
- A health signal that is withheld when the evidence is weak
- A 36-month program model with three scenarios, one of which loses money
- A pilot gate that stops for safety before it looks at the result

## The AI analyst

The analyst has five tools. None of them can change anything.

| Tool                   | What it returns                                 | Type      |
| ---------------------- | ----------------------------------------------- | --------- |
| `get_support_overview` | Cases, repeat contacts and hours by topic       | Read      |
| `get_partner_journey`  | How many new partners reach each step           | Read      |
| `score_partner_health` | The health signal, or the reason it is withheld | Calculate |
| `simulate_program`     | A 36-month scenario for the first feature       | Calculate |
| `rank_features`        | The feature ranking and its inputs              | Read      |

There are two modes, and the app always shows which one is active.

|                       | Guided analyst                                   | Live AI analyst                                              |
| --------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| Where                 | The public site, and the local app without a key | Only on your own computer                                    |
| Who picks the tool    | Fixed keyword rules                              | A language model, through the OpenAI API                     |
| Who writes the answer | A text template                                  | The language model                                           |
| Network               | None                                             | Calls the provider with your own key                         |
| Limits                | One question at a time                           | Four rounds of tools, a timeout and 12 questions per session |

Both modes use the same tools and the same argument checks. Every answer shows the tools that ran and their results. The live mode was tested with simulated provider responses, not with a real key.

```mermaid
flowchart LR
    Q[Question] --> G[Guided rules<br/>public site]
    Q --> L[Language model<br/>optional, local]
    G --> T[Five read-only tools]
    L --> T
    T --> D[Synthetic data and models]
    T --> A[Answer and evidence]
    A --> H[A person decides]
```

## Main assumptions

- 940 fictional gyms and studios, 26 weeks, 5,122 generated cases and 620 new partners
- 6,400 partners in the program model, with 2.6 simple statement questions each per year
- $36 per team hour, $130,000 to build and $3,400 a month to run
- 52% of simple questions solved, 78% of partners reached and 1.6 points more partners staying in the base case

What to keep in mind:

- The health signal can bring help sooner. It never blocks help, changes a price or delays a payment.
- Fewer contacts is not a success by itself. A quiet partner may have given up.
- The cautious scenario loses money, so the study asks only for discovery and the first release.

The formulas are in the [methodology](docs/METHODOLOGY.md).

## Run locally

You need Node.js 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run dev
```

Open http://127.0.0.1:4413. Everything works without a key.

| Command                         | What it does                                             |
| ------------------------------- | -------------------------------------------------------- |
| `npm test`                      | Runs the tests                                           |
| `npm run scan`                  | Looks for secrets and private files in the tracked files |
| `npm run build` and `npm start` | Builds and serves the local app                          |
| `npm run build:public`          | Builds and checks the public site                        |
| `npm run build:pdf`             | Prints the slides to `docs/presentation.pdf`             |
| `npm run capture`               | Updates the screenshots                                  |

The last two need an installed Chrome and a public build.

### Optional live mode

Set `OPENAI_API_KEY` and `OPENAI_MODEL` in the environment of the server process. Use your own values and never commit them. Without both, the app stays in guided mode. See [security](SECURITY.md).

## Technology

React, Vite, Node.js and JavaScript, with charts written as SVG. The OpenAI API is optional. The only fonts are open source and served by the site itself.

More detail: [architecture](docs/ARCHITECTURE.md), [deployment](docs/DEPLOYMENT.md) and [checks](docs/VERIFICATION.md).

## Author

**Guilherme Camaratta.** Personal study in product strategy, frontend, backend and AI.

No reuse license is granted at this time. Dependencies keep their own licenses.
