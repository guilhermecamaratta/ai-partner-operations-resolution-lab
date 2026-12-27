# Methodology

All figures are synthetic or calculated from stated assumptions. Money is in illustrative US dollars.

## Data

`src/data/dataset.js` creates 26 weeks of support cases for 940 fictional gyms and studios, called partners, and a separate group of 620 new partners. Each topic has an authored share, a chance of a repeat contact and a handling time. A fixed seed makes every run identical. The five partners in the prototype are written by hand. No external data is imported.

## Support figures

- Repeat contact rate = cases with more than one contact ÷ all cases.
- Verified rate = cases with a confirmed result ÷ all cases.
- Team hours include the time of repeat contacts. The cost uses an assumed $36 per hour.

## Routing order

1. Access: is this person allowed to ask?
2. Money: do the payment records agree?
3. Records: are they less than 30 days old?
4. The partner: did they ask for a person?
5. History: is this a new partner, or a problem that keeps coming back?
6. Only then, a guided answer.

## Health signal

Score = 100 × (1 − 0.45 × share of cases open − 0.30 × share with a repeat contact − 0.25 × share closed late).

It is withheld below 10 complete cases or when records are out of date. The weights are a judgment and would need testing.

## Program value

- 36 months. The feature starts in month 6 and reaches full use in month 18.
- Time value = simple questions solved × minutes per statement case × hourly cost.
- Value of partners who stay = partners reached × retention lift × yearly value.
- Return = (benefit − cost) ÷ cost. Payback is the first month when the cumulative result stays above zero.
- The discounted value uses 14% a year.

## Pilot gate

Safety limits come first. Then the gate compares repeat contacts in two equal groups with a 95% interval. It expands only when the whole interval shows fewer repeat contacts, and it keeps testing when the interval includes no change.

## Feature ranking

Score = reach × impact × confidence ÷ effort. Reach counts the partners with a case on the topic in the last 13 weeks. The other three are judgments.

## How to read the evidence

- **Synthetic observation:** can be recalculated from the generated data.
- **Assumption:** an input chosen for the study.
- **Hypothesis:** a possible explanation that needs a test.
- **Recommendation:** a next step to consider.

None of these describes a real company or a measured commercial result.
