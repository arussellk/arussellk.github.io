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

<img alt="Plot of card simulation outcomes by risk tolerance with cards drawn. Deck is A, 1..10." src="/images/card-sim-ace-1-10.png" width="100%" />

We also simulate a version of the game with a wildcard `"W"` that can take on the
value of any card already in hand.
This modification to the deck increases the chance to reach `"21"`.

<img alt="Plot of card simulation outcomes by risk tolerance with cards drawn. Deck is W, A, 1..10" src="/images/card-sim-wild-ace-1-10.png" width="100%" />

The simulation code is in TypeScript and charting is in Python via `matplotlib`.

```ts
// blackjack-inspired card draw for custom TTRPG.

import { writeFile } from 'node:fs/promises';

const baseDeck = ["W", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;
type Card = typeof baseDeck[number];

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

    const vals = handVals(hand);
    if (vals.includes(21)) {
      return { outcome: "21", cardsDrawn: hand.length };
    } else if (vals.every(x => x > 21)) {
      return { outcome: "bust", cardsDrawn: hand.length };
    }

    const safeCards = deck.filter((c: Card) => handVals([...hand, c]).some((x: number) => x <= 21));
    const chanceToBust = 1 - safeCards.length / deck.length;

    if (chanceToBust > bustTolerance) {
      return { outcome: "1-20", cardsDrawn: hand.length };
    }
  }
}

function runSimulation()  {
  const tols = Array(101).fill(null).map((_, idx) => idx/100);
  const datapoints = tols.map((tol) => {
    const numTrials = 10_000;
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
  return datapoints;
}
const datapoints = runSimulation();
const s = stringify(datapoints);
await writeFile('./data/wild-ace-1-10.json', s, 'utf8');

/** All possible values of the current hand. */
function handVals(hand: Card[]): number[] {
  if (hand.includes("W")) {
    const withoutWild = hand.filter(x => x !== "W");
    if (withoutWild.length === 0) {
      return [0];
    }
    return withoutWild.flatMap(x => handVals([...withoutWild, x]));
  } else {
    return hand.reduce((acc: number[], card: Card) => {
      const vals = cardVals(card, hand);
      return acc.flatMap(accVal => vals.map(val => val + accVal));
    }, [0]);
  }
}

/**
 * The possible values that one card can be.
 * Most cards only have one value.
 * The hand gives context to figure out the possible values for "W".
 **/
function cardVals(card: Card, hand: Card[]): number[] {
  if (card === "W") {
    const withoutWild = hand.filter(x => x !== "W");
    return withoutWild.flatMap((x: Card) => cardVals(x, withoutWild));
  } else if (card === "A") {
    return [1, 11];
  } else {
    return [Number(card)];
  }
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

&nbsp;

```python
import matplotlib.pyplot as plt
import json

fig, ax1 = plt.subplots()

with open("./data/wild-ace-1-10.json", "r", encoding="utf-8") as file:
    data = json.load(file)

x = [d["tol"] for d in data]

for key in ['21', '1-20', 'bust']:
    y = [float(d['series'].get(key, 0)) for d in data]
    ax1.plot(x, y, label=key)
ax1.set_xlabel("Bust tolerance")
ax1.set_ylabel("Proportion")
ax1.set_ylim(0, 1)

ax2 = ax1.twinx()
ax2.set_ylim(2, 5)
ax2.set_prop_cycle(color=['tab:red', 'tab:purple'])
for key in ['avgCardsDrawn', 'modeCardsDrawn']:
    y = [float(d[key]) for d in data]
    ax2.plot(x, y, linestyle='--', label=key)

lines1, labels1 = ax1.get_legend_handles_labels()
lines2, labels2 = ax2.get_legend_handles_labels()
ax1.legend(lines1 + lines2, labels1 + labels2, loc='center left')

# Chance to get the shown outcome when following the rule "draw another card until the chance to bust exceeds tol.
plt.title("Proportion of outcomes and cards drawn by bust tolerance\nDeck=[W, A, 1..10]")
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig("./charts/wild-ace-1-10.png", dpi=300, bbox_inches="tight")
plt.show()
```