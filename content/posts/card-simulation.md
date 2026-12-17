---
title: Card Simulation
---

Simulation for a custom card game.
The idea is to pick how "risky" of a player to be via `bustTolerance` and
simulate outcomes to empirically see how often the preferred outcome of getting `"21"` happens.

The chance to bust grows dramatically for riskier play, while the chance to reach `"21"`
grows moderately and caps around 20% for always drawing another card if able.

<img alt="Plot of card simulation outcomes by risk tolerance." src="/images/card-simulation.png" width="100%" />

In this custom card game,
drawing more cards is beneficial because each card has a positive effect on the game.
The following plot additionally shows the average and mode (most common) number
of cards drawn.
The dip around 83% risk tolerance is caused by a large number of 4-card runs becoming
5-card runs (shown by the sharp rise in average cards drawn),
but not enough to become the most common outcome.

<img alt="Plot of card simulation outcomes by risk tolerance with cards drawn." src="/images/card-simulation-with-card-draw.png" width="100%" />

The simulation code is in TypeScript and charting is in Python via `matplotlib`.

```ts
// blackjack-inspired card draw for custom TTRPG.

const baseDeck = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;
type Card = typeof baseDeck[number];
type Deck = Card[];

type Outcome = "1-20" | "21" | "bust";
interface Result {
  outcome: Outcome;
  cardsDrawn: number;
}
function trial(
  // bustTolerance is the acceptable chance that drawing a card will bust
  bustTolerance: number,
): Result {
  const deck = shuffled(baseDeck);

  const hand: Card[] = [];
  while (true) {
    const card: Card = deck.shift()!;
    hand.push(card);

    const val = handVal(hand);
    if (val === 21) {
      return { outcome: "21", cardsDrawn: hand.length };
    } else if (val > 21) {
      return { outcome: "bust", cardsDrawn: hand.length };
    }

    const remainder = 21 - val;
    if (remainder < 1) {
      throw new Error('The logic to check for current val changed; need to fix up safeCard logic below.');
    }
    const safeCards = deck.filter(x => {
      // As long as we have at least 1 remainder, "A" is ok.
      return x === "A" || cardVal(x) <= remainder;
    });
    const chanceToBust = 1 - safeCards.length / deck.length;

    if (chanceToBust > bustTolerance) {
      return { outcome: "1-20", cardsDrawn: hand.length };
    }
  }
}

const tols = Array(101).fill(null).map((_, idx) => idx/100);
const datapoints = tols.map((tol) => {
  const numTrials = 100_000;
  const trials: Result[] = Array(numTrials).fill(null).map(x => trial(tol));
  const grouped: Record<Outcome, string> = Object.fromEntries(
    Object.entries(
      Object.groupBy(trials, x => x.outcome)
    ).map(([outcome, results]) => [outcome, (results.length / numTrials).toFixed(2)])
    .sort()
  );
  const avgCardsDrawn = (trials.reduce((acc, x) => acc + x.cardsDrawn, 0) / numTrials).toFixed(2);
  const modeCardsDrawn: number = Object.entries(
    Object.groupBy(trials, x => x.cardsDrawn)
  ).map(([numCards, trials]) => [Number(numCards), (trials ?? []).length])
  .sort((a, b) => b[1] - a[1])[0][0];

  return {
    tol,
    avgCardsDrawn,
    modeCardsDrawn,
    series: grouped,
  };
});

console.log(stringify(datapoints));

function handVal(hand: Card[]): number {
  const val = hand.reduce((acc, x) => acc + cardVal(x), 0);
  const hasAce = hand.includes("A");
  if (val > 21 && hasAce) {
    return val - 10;
  } else {
    return val;
  }
}
function cardVal(card: Card): number {
  return card === "A" ? 11 : Number(card);
}

function update(vals: number[], card: Card): number[] {
  const cardVals: number[] = card === "A" ? [1, 11] : [Number(card)];
  const newVals = vals.flatMap(x => cardVals.map(y => x + y));
  const withoutBust = newVals.filter(x => x <= 21);
  return withoutBust;
}

// https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle
function shuffled<T>(original: readonly T[]): T[] {
  const copy = [...original];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stringify<T>(list: T[]): string {
  return '[\n'
  + list.map(x => '  ' + JSON.stringify(x)).join(',\n')
  + '\n]';
}
```

```python
import matplotlib.pyplot as plt
import json

# data from TS simulation
data = json.loads("""
[
  {"tol":0,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.01,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.02,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.03,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.04,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.05,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.06,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.07,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.08,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.09,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.1,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.11,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.12,"avgCardsDrawn":"2.41","modeCardsDrawn":2,"series":{"21":"0.05","1-20":"0.95"}},
  {"tol":0.13,"avgCardsDrawn":"2.52","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.93","bust":"0.01"}},
  {"tol":0.14,"avgCardsDrawn":"2.52","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.93","bust":"0.01"}},
  {"tol":0.15,"avgCardsDrawn":"2.56","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.16,"avgCardsDrawn":"2.56","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.17,"avgCardsDrawn":"2.56","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.92","bust":"0.02"}},
  {"tol":0.18,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.19,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.92","bust":"0.02"}},
  {"tol":0.2,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.92","bust":"0.02"}},
  {"tol":0.21,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.22,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.23,"avgCardsDrawn":"2.56","modeCardsDrawn":2,"series":{"21":"0.06","1-20":"0.92","bust":"0.02"}},
  {"tol":0.24,"avgCardsDrawn":"2.57","modeCardsDrawn":2,"series":{"21":"0.07","1-20":"0.91","bust":"0.02"}},
  {"tol":0.25,"avgCardsDrawn":"2.73","modeCardsDrawn":3,"series":{"21":"0.08","1-20":"0.86","bust":"0.05"}},
  {"tol":0.26,"avgCardsDrawn":"2.73","modeCardsDrawn":3,"series":{"21":"0.08","1-20":"0.86","bust":"0.05"}},
  {"tol":0.27,"avgCardsDrawn":"2.73","modeCardsDrawn":3,"series":{"21":"0.08","1-20":"0.86","bust":"0.06"}},
  {"tol":0.28,"avgCardsDrawn":"2.73","modeCardsDrawn":3,"series":{"21":"0.08","1-20":"0.87","bust":"0.05"}},
  {"tol":0.29,"avgCardsDrawn":"2.79","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.3,"avgCardsDrawn":"2.79","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.31,"avgCardsDrawn":"2.79","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.32,"avgCardsDrawn":"2.79","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.33,"avgCardsDrawn":"2.79","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.34,"avgCardsDrawn":"2.80","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.84","bust":"0.07"}},
  {"tol":0.35,"avgCardsDrawn":"2.80","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.83","bust":"0.08"}},
  {"tol":0.36,"avgCardsDrawn":"2.80","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.83","bust":"0.07"}},
  {"tol":0.37,"avgCardsDrawn":"2.80","modeCardsDrawn":3,"series":{"21":"0.09","1-20":"0.83","bust":"0.08"}},
  {"tol":0.38,"avgCardsDrawn":"2.92","modeCardsDrawn":3,"series":{"21":"0.10","1-20":"0.79","bust":"0.11"}},
  {"tol":0.39,"avgCardsDrawn":"2.91","modeCardsDrawn":3,"series":{"21":"0.10","1-20":"0.79","bust":"0.11"}},
  {"tol":0.4,"avgCardsDrawn":"2.92","modeCardsDrawn":3,"series":{"21":"0.10","1-20":"0.79","bust":"0.11"}},
  {"tol":0.41,"avgCardsDrawn":"2.92","modeCardsDrawn":3,"series":{"21":"0.10","1-20":"0.79","bust":"0.11"}},
  {"tol":0.42,"avgCardsDrawn":"2.92","modeCardsDrawn":3,"series":{"21":"0.10","1-20":"0.79","bust":"0.11"}},
  {"tol":0.43,"avgCardsDrawn":"3.03","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.16"}},
  {"tol":0.44,"avgCardsDrawn":"3.02","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.15"}},
  {"tol":0.45,"avgCardsDrawn":"3.02","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.16"}},
  {"tol":0.46,"avgCardsDrawn":"3.03","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.15"}},
  {"tol":0.47,"avgCardsDrawn":"3.03","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.16"}},
  {"tol":0.48,"avgCardsDrawn":"3.02","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.15"}},
  {"tol":0.49,"avgCardsDrawn":"3.02","modeCardsDrawn":3,"series":{"21":"0.11","1-20":"0.73","bust":"0.16"}},
  {"tol":0.5,"avgCardsDrawn":"3.12","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.69","bust":"0.19"}},
  {"tol":0.51,"avgCardsDrawn":"3.12","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.52,"avgCardsDrawn":"3.12","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.53,"avgCardsDrawn":"3.13","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.54,"avgCardsDrawn":"3.12","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.55,"avgCardsDrawn":"3.11","modeCardsDrawn":3,"series":{"21":"0.12","1-20":"0.69","bust":"0.19"}},
  {"tol":0.56,"avgCardsDrawn":"3.13","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.57,"avgCardsDrawn":"3.12","modeCardsDrawn":3,"series":{"21":"0.13","1-20":"0.68","bust":"0.19"}},
  {"tol":0.58,"avgCardsDrawn":"3.26","modeCardsDrawn":3,"series":{"21":"0.14","1-20":"0.59","bust":"0.27"}},
  {"tol":0.59,"avgCardsDrawn":"3.26","modeCardsDrawn":3,"series":{"21":"0.14","1-20":"0.59","bust":"0.27"}},
  {"tol":0.6,"avgCardsDrawn":"3.26","modeCardsDrawn":3,"series":{"21":"0.14","1-20":"0.59","bust":"0.27"}},
  {"tol":0.61,"avgCardsDrawn":"3.26","modeCardsDrawn":3,"series":{"21":"0.14","1-20":"0.59","bust":"0.27"}},
  {"tol":0.62,"avgCardsDrawn":"3.27","modeCardsDrawn":3,"series":{"21":"0.14","1-20":"0.59","bust":"0.27"}},
  {"tol":0.63,"avgCardsDrawn":"3.36","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.55","bust":"0.30"}},
  {"tol":0.64,"avgCardsDrawn":"3.36","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.56","bust":"0.30"}},
  {"tol":0.65,"avgCardsDrawn":"3.36","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.56","bust":"0.30"}},
  {"tol":0.66,"avgCardsDrawn":"3.36","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.56","bust":"0.30"}},
  {"tol":0.67,"avgCardsDrawn":"3.43","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.50","bust":"0.35"}},
  {"tol":0.68,"avgCardsDrawn":"3.43","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.50","bust":"0.35"}},
  {"tol":0.69,"avgCardsDrawn":"3.43","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.50","bust":"0.34"}},
  {"tol":0.7,"avgCardsDrawn":"3.43","modeCardsDrawn":3,"series":{"21":"0.16","1-20":"0.50","bust":"0.35"}},
  {"tol":0.71,"avgCardsDrawn":"3.43","modeCardsDrawn":3,"series":{"21":"0.15","1-20":"0.50","bust":"0.35"}},
  {"tol":0.72,"avgCardsDrawn":"3.55","modeCardsDrawn":4,"series":{"21":"0.17","1-20":"0.41","bust":"0.42"}},
  {"tol":0.73,"avgCardsDrawn":"3.55","modeCardsDrawn":4,"series":{"21":"0.17","1-20":"0.41","bust":"0.42"}},
  {"tol":0.74,"avgCardsDrawn":"3.55","modeCardsDrawn":4,"series":{"21":"0.17","1-20":"0.41","bust":"0.42"}},
  {"tol":0.75,"avgCardsDrawn":"3.62","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.37","bust":"0.45"}},
  {"tol":0.76,"avgCardsDrawn":"3.62","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.37","bust":"0.45"}},
  {"tol":0.77,"avgCardsDrawn":"3.62","modeCardsDrawn":4,"series":{"21":"0.17","1-20":"0.38","bust":"0.45"}},
  {"tol":0.78,"avgCardsDrawn":"3.61","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.38","bust":"0.45"}},
  {"tol":0.79,"avgCardsDrawn":"3.62","modeCardsDrawn":4,"series":{"21":"0.17","1-20":"0.38","bust":"0.45"}},
  {"tol":0.8,"avgCardsDrawn":"3.63","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.36","bust":"0.46"}},
  {"tol":0.81,"avgCardsDrawn":"3.63","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.36","bust":"0.46"}},
  {"tol":0.82,"avgCardsDrawn":"3.63","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.36","bust":"0.46"}},
  {"tol":0.83,"avgCardsDrawn":"3.63","modeCardsDrawn":4,"series":{"21":"0.18","1-20":"0.37","bust":"0.46"}},
  {"tol":0.84,"avgCardsDrawn":"3.75","modeCardsDrawn":3,"series":{"21":"0.19","1-20":"0.25","bust":"0.56"}},
  {"tol":0.85,"avgCardsDrawn":"3.76","modeCardsDrawn":3,"series":{"21":"0.19","1-20":"0.25","bust":"0.56"}},
  {"tol":0.86,"avgCardsDrawn":"3.89","modeCardsDrawn":4,"series":{"21":"0.20","1-20":"0.15","bust":"0.65"}},
  {"tol":0.87,"avgCardsDrawn":"3.90","modeCardsDrawn":4,"series":{"21":"0.20","1-20":"0.15","bust":"0.65"}},
  {"tol":0.88,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.89,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.9,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.91,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.92,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.93,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.94,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.95,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.96,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.97,"avgCardsDrawn":"3.95","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.98,"avgCardsDrawn":"3.95","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":0.99,"avgCardsDrawn":"3.94","modeCardsDrawn":4,"series":{"21":"0.21","1-20":"0.13","bust":"0.66"}},
  {"tol":1,"avgCardsDrawn":"4.15","modeCardsDrawn":4,"series":{"21":"0.22","bust":"0.78"}}
]
""")

plt.clf() # clear figure; handy in Jupyter notebook

fig, ax1 = plt.subplots()

x = [d["tol"] for d in data]

for key in ['21', '1-20', 'bust']:
    y = [float(d['series'].get(key, 0)) for d in data]
    ax1.plot(x, y, label=key)
ax1.set_xlabel("Bust tolerance")
ax1.set_ylabel("Proportion")
ax1.set_ylim(0, 1)

ax2 = ax1.twinx()
ax2.set_prop_cycle(color=['tab:red', 'tab:purple'])
for key in ['avgCardsDrawn', 'modeCardsDrawn']:
    y = [float(d[key]) for d in data]
    ax2.plot(x, y, linestyle='--', label=key)

lines1, labels1 = ax1.get_legend_handles_labels()
lines2, labels2 = ax2.get_legend_handles_labels()
ax1.legend(lines1 + lines2, labels1 + labels2, loc='center left')

# Chance to get the shown outcome when following the rule "draw another card until the chance to bust exceeds tol.
plt.title("Proportion of outcomes and cards drawn by bust tolerance")
plt.grid(alpha=0.3)
plt.tight_layout()
# save to Jupyter workspace
# plt.savefig("chart.png", dpi=300, bbox_inches="tight")
plt.show()
```