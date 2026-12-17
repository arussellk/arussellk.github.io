// src/ui/root.tsx
import React2 from "react";
import { createRoot } from "react-dom/client";

// src/ui/app.tsx
import React from "react";

// src/fit-comparison/pool1.ts
var pool1 = [
  { id: "o1", attrs: ["blue"] },
  { id: "o2", attrs: ["blue"] },
  { id: "o3", attrs: [] },
  { id: "o4", attrs: ["blue"] },
  { id: "o5", attrs: ["blue", "striped"] },
  { id: "o6", attrs: ["blue"] },
  { id: "o7", attrs: ["blue", "striped"] },
  { id: "o8", attrs: ["blue"] },
  { id: "o9", attrs: [] },
  { id: "o10", attrs: ["blue"] },
  { id: "o11", attrs: ["blue", "striped"] },
  { id: "o12", attrs: [] },
  { id: "o13", attrs: ["blue"] },
  { id: "o14", attrs: ["blue", "striped"] },
  { id: "o15", attrs: ["blue", "striped"] },
  { id: "o16", attrs: ["blue"] },
  { id: "o17", attrs: ["blue"] },
  { id: "o18", attrs: ["blue"] },
  { id: "o19", attrs: ["blue", "striped"] },
  { id: "o20", attrs: ["blue"] },
  { id: "o21", attrs: [] },
  { id: "o22", attrs: ["blue", "striped"] },
  { id: "o23", attrs: ["blue"] },
  { id: "o24", attrs: ["blue", "striped"] },
  { id: "o25", attrs: ["blue", "striped"] },
  { id: "o26", attrs: ["blue", "striped"] },
  { id: "o27", attrs: ["blue", "striped"] },
  { id: "o28", attrs: ["blue"] },
  { id: "o29", attrs: ["blue"] },
  { id: "o30", attrs: ["blue", "striped"] },
  { id: "o31", attrs: ["blue", "striped"] },
  { id: "o32", attrs: [] },
  { id: "o33", attrs: ["blue"] },
  { id: "o34", attrs: [] },
  { id: "o35", attrs: ["blue", "striped"] },
  { id: "o36", attrs: ["blue"] },
  { id: "o37", attrs: ["blue", "striped"] },
  { id: "o38", attrs: ["blue", "striped"] },
  { id: "o39", attrs: ["blue"] },
  { id: "o40", attrs: ["blue"] },
  { id: "o41", attrs: ["blue", "striped"] },
  { id: "o42", attrs: ["blue"] },
  { id: "o43", attrs: ["blue", "striped"] },
  { id: "o44", attrs: ["blue", "striped"] },
  { id: "o45", attrs: ["blue"] },
  { id: "o46", attrs: [] },
  { id: "o47", attrs: ["blue"] },
  { id: "o48", attrs: ["blue", "striped"] },
  { id: "o49", attrs: ["blue", "striped"] },
  { id: "o50", attrs: ["blue", "striped"] },
  { id: "o51", attrs: ["blue", "striped"] },
  { id: "o52", attrs: ["blue"] },
  { id: "o53", attrs: ["blue"] },
  { id: "o54", attrs: ["blue"] },
  { id: "o55", attrs: [] },
  { id: "o56", attrs: ["blue", "striped"] },
  { id: "o57", attrs: [] },
  { id: "o58", attrs: ["blue"] },
  { id: "o59", attrs: [] },
  { id: "o60", attrs: ["blue", "striped"] },
  { id: "o61", attrs: ["blue", "striped"] },
  { id: "o62", attrs: ["blue", "striped"] },
  { id: "o63", attrs: ["blue", "striped"] },
  { id: "o64", attrs: ["blue"] },
  { id: "o65", attrs: ["blue"] },
  { id: "o66", attrs: [] },
  { id: "o67", attrs: ["blue", "striped"] },
  { id: "o68", attrs: ["blue"] },
  { id: "o69", attrs: [] },
  { id: "o70", attrs: ["blue", "striped"] },
  { id: "o71", attrs: ["blue"] },
  { id: "o72", attrs: ["blue", "striped"] },
  { id: "o73", attrs: ["blue"] },
  { id: "o74", attrs: [] },
  { id: "o75", attrs: ["blue", "striped"] },
  { id: "o76", attrs: [] },
  { id: "o77", attrs: ["blue"] },
  { id: "o78", attrs: [] },
  { id: "o79", attrs: ["blue"] },
  { id: "o80", attrs: ["blue"] },
  { id: "o81", attrs: ["blue", "striped"] },
  { id: "o82", attrs: ["blue"] },
  { id: "o83", attrs: ["blue", "striped"] },
  { id: "o84", attrs: ["blue"] },
  { id: "o85", attrs: ["blue", "striped"] },
  { id: "o86", attrs: ["blue"] },
  { id: "o87", attrs: [] },
  { id: "o88", attrs: ["blue"] },
  { id: "o89", attrs: [] },
  { id: "o90", attrs: [] },
  { id: "o91", attrs: ["blue"] },
  { id: "o92", attrs: ["blue"] },
  { id: "o93", attrs: ["blue", "striped"] },
  { id: "o94", attrs: ["blue", "striped"] },
  { id: "o95", attrs: ["blue"] },
  { id: "o96", attrs: ["blue", "striped"] },
  { id: "o97", attrs: ["blue"] },
  { id: "o98", attrs: [] },
  { id: "o99", attrs: ["blue", "striped"] },
  { id: "o100", attrs: ["blue"] }
];

// src/grader.ts
function gradeFitTracker(tracker) {
  const placements = Object.values(tracker.bucketById).flatMap(
    (bucket) => Array.from(bucket.objIds).map(
      (objId) => ({
        bucketId: bucket.id,
        objId
      })
    )
  );
  const knownBucketIds = new Set(Object.keys(tracker.bucketById));
  const knownObjIds = new Set(Object.keys(tracker.objById));
  const badRefs = placements.filter(
    (x) => !knownBucketIds.has(x.bucketId) || !knownObjIds.has(x.objId)
  );
  if (badRefs.length > 0) {
    return {
      verdict: "invalid",
      errors: badRefs.map(
        (x) => `Placement refers to unknown bucket or obj: (${x.bucketId}, ${x.objId})`
      )
    };
  }
  const reusedObjs = Object.entries(Object.groupBy(placements, (x) => x.objId)).filter(
    ([_id, objs]) => (objs ?? []).length > 1
  );
  if (reusedObjs.length > 0) {
    return {
      verdict: "invalid",
      errors: reusedObjs.map(
        ([id, objs]) => `Obj is placed more than once. ${id} is placed in ${objs?.map((x) => x.bucketId).join()}.`
      )
    };
  }
  const placementsMissingRequiredAttr = placements.filter((x) => {
    const bucket = tracker.bucketById[x.bucketId];
    const obj = tracker.objById[x.objId];
    const objAttrs = new Set(obj.attrs);
    return !bucket.attrs.every((req) => objAttrs.has(req));
  });
  if (placementsMissingRequiredAttr.length > 0) {
    return {
      verdict: "invalid",
      errors: placementsMissingRequiredAttr.map(
        (x) => `Placement is missing at least one required attribute: (${x.bucketId}, ${x.objId})`
      )
    };
  }
  const bucketAndObjsInBuckets = Object.values(tracker.bucketById).map((bucket) => {
    const objsInBucket = placements.filter((p) => p.bucketId === bucket.id).map((p) => p.objId).map((objId) => tracker.objById[objId]);
    return { bucket, objsInBucket };
  });
  const overfilledBuckets = bucketAndObjsInBuckets.filter(
    ({ bucket, objsInBucket }) => objsInBucket.length > bucket.n
  );
  if (overfilledBuckets.length > 0) {
    return {
      verdict: "invalid",
      errors: overfilledBuckets.map(
        (x) => `Bucket is overfilled: ${x.bucket.id} has ${x.objsInBucket.length} placements, should have max ${x.bucket.n}`
      )
    };
  }
  const gradedBuckets = bucketAndObjsInBuckets.map(({ bucket, objsInBucket }) => {
    const gradedReqs = bucket.fuzzyReqs.map((r) => {
      const objsWithReq = objsInBucket.filter((x) => x.attrs.includes(r.attr));
      let reqMiss;
      let reqWarnings;
      if (objsWithReq.length < r.min) {
        reqMiss = r.min - objsWithReq.length;
        reqWarnings = [`Bucket req '${r.attr}' is below desired range [${r.min}-${r.max}]`];
      } else if (objsWithReq.length > r.max) {
        reqMiss = objsWithReq.length - r.max;
        reqWarnings = [`Bucket req '${r.attr}' is above desired range [${r.min}-${r.max}]`];
      } else {
        reqMiss = 0;
        reqWarnings = [];
      }
      return {
        req: r,
        objsWithReq,
        reqMiss,
        reqWarnings
      };
    });
    let bucketMiss;
    let bucketWarnings;
    if (objsInBucket.length < bucket.n) {
      bucketMiss = bucket.n - objsInBucket.length;
      bucketWarnings = [
        `Bucket '${bucket.id}' is underfilled (have ${objsInBucket.length}, want ${bucket.n})`
      ];
    } else if (objsInBucket.length > bucket.n) {
      throw new Error(`Overfilled bucket ${bucket.id} should have been checked earlier.`);
    } else {
      bucketMiss = 0;
      bucketWarnings = [];
    }
    return {
      bucket,
      bucketMiss,
      bucketWarnings,
      gradedReqs
    };
  });
  const score = getScore(gradedBuckets);
  const warnings = gradedBuckets.flatMap((gb) => [
    ...gb.bucketWarnings,
    ...gb.gradedReqs.flatMap((gr) => gr.reqWarnings)
  ]);
  if (warnings.length > 0) {
    return {
      verdict: "incomplete",
      score,
      warnings
    };
  }
  return {
    score: 1,
    verdict: "complete"
  };
}
function gradeFit(buckets, objs, fit) {
  try {
    const tracker = initializeFitTracker(buckets, objs, fit);
    return gradeFitTracker(tracker);
  } catch (error) {
    if (error instanceof Error) {
      return {
        verdict: "invalid",
        errors: [error.message]
      };
    }
    throw error;
  }
}
function getScore(gradedBuckets) {
  const totalN = sum(gradedBuckets.map((gb) => gb.bucket.n));
  const bucketMiss = Math.sqrt(
    sum(gradedBuckets.map((gb) => gb.bucket.n / totalN * gb.bucketMiss ** 2))
  );
  const reqMiss = Math.sqrt(
    sum(
      gradedBuckets.flatMap(
        (gb) => gb.gradedReqs.map((gr) => 1 / gb.gradedReqs.length * gr.reqMiss ** 2)
      )
    )
  );
  const loss = bucketMiss + reqMiss;
  return 1 - loss / totalN;
}
function sum(ns) {
  return ns.reduce((acc, n) => acc + n, 0);
}

// src/rand.ts
var prng = mulberry32;
function mulberry32(a) {
  return function() {
    var t = a += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// src/fit.ts
function initializeFitTracker(buckets, objs, fit) {
  const tracker = {
    bucketById: Object.fromEntries(
      buckets.map((b) => ({
        ...b,
        objIds: /* @__PURE__ */ new Set(),
        fuzzyReqs: b.fuzzyReqs.map((r) => ({
          ...r,
          objIds: /* @__PURE__ */ new Set()
        }))
      })).map((x) => [x.id, x])
    ),
    objById: Object.fromEntries(objs.map((x) => [x.id, x]))
  };
  for (const p of fit?.placements ?? []) {
    const b = tracker.bucketById[p.bucketId];
    const o = tracker.objById[p.objId];
    if (b === void 0 || o === void 0) {
      throw new Error(`Placement refers to unknown bucket or obj: (${p.bucketId}, ${p.objId})`);
    }
    insertObj(b, o);
  }
  return tracker;
}
function insertObj(bucket, obj) {
  bucket.objIds.add(obj.id);
  for (const attr of obj.attrs) {
    bucket.fuzzyReqs.find((x) => x.attr === attr)?.objIds.add(obj.id);
  }
}
function removeObj(bucket, obj) {
  bucket.objIds.delete(obj.id);
  for (const attr of obj.attrs) {
    bucket.fuzzyReqs.find((x) => x.attr === attr)?.objIds.delete(obj.id);
  }
}
function fillObjs(ctx, tracker) {
  for (const obj of Object.values(tracker.objById)) {
    const placements = validPlacements(tracker.bucketById, obj);
    if (isNonEmpty(placements)) {
      const { bucketId } = pickPlacement(ctx, placements);
      const bucket = tracker.bucketById[bucketId];
      insertObj(bucket, obj);
    }
  }
}
function findFit(ctx, buckets, objs) {
  const { strategy } = ctx;
  const isGreedy = strategy === "greedy_pick_first_bucket" || strategy === "greedy_pick_random_bucket";
  if (isGreedy) {
    const tracker = initializeFitTracker(buckets, objs);
    fillObjs(ctx, tracker);
    const fit = convertToFit(ctx, tracker.bucketById);
    return fit;
  } else if (strategy === "genetic") {
    return findFitGenetic(ctx, buckets, objs);
  }
  throw new Error(`Unsupported fit strategy: ${strategy}`);
}
var [startGeneration, maxGenerationInclusive] = [1, 10];
var evictionRate = 0.2;
var familySize = 10;
function findFitGenetic(ctx, buckets, objs) {
  const trackers = Array(familySize).fill(null).map((_) => {
    const t = initializeFitTracker(buckets, objs);
    fillObjs(ctx, t);
    return t;
  });
  for (let gen = startGeneration; gen <= maxGenerationInclusive; gen++) {
    for (const [idx, tracker] of trackers.entries()) {
      if (gen > startGeneration) {
        mutate(ctx, tracker, gen);
      }
      const fit = convertToFit(ctx, tracker.bucketById);
      const g = gradeFit(buckets, objs, fit);
      if (g.verdict === "complete") {
        return {
          ...fit,
          additionalConstructionInfo: `Fit found at generation=${gen}; i=${idx}.`
        };
      }
    }
  }
  throw new Error("Multiple generations not impelemented yet.");
}
function mutate(ctx, tracker, generation) {
  if (generation > maxGenerationInclusive) {
    return;
  }
  for (const bucket of Object.values(tracker.bucketById)) {
    for (const objId of bucket.objIds) {
      const r = ctx.prng();
      if (r < evictionRate) {
        removeObj(bucket, tracker.objById[objId]);
      }
    }
  }
  const usedObjIds = Object.values(tracker.bucketById).map((bucket) => bucket.objIds).reduce((acc, bucket) => {
    return acc.union(bucket);
  }, /* @__PURE__ */ new Set());
  const unusedObjs = Object.values(tracker.objById).map((obj) => obj).filter((x) => !usedObjIds.has(x.id));
  const shuffledUnused = shuffled(ctx.prng, unusedObjs);
  for (const obj of shuffledUnused) {
    const placements = validPlacements(tracker.bucketById, obj);
    if (isNonEmpty(placements)) {
      const { bucketId } = pickPlacement(ctx, placements);
      const bucket = tracker.bucketById[bucketId];
      insertObj(bucket, obj);
    }
  }
  return;
}
function validPlacements(bucketById, obj) {
  const objAttrs = new Set(obj.attrs);
  const allowedBuckets = Object.values(bucketById).filter((b) => b.attrs.every((x) => objAttrs.has(x))).filter((b) => b.objIds.size < b.n);
  const placements = allowedBuckets.map(
    (x) => ({
      bucketId: x.id,
      objId: obj.id
    })
  );
  return placements;
}
function pickPlacement(ctx, placements) {
  const { strategy } = ctx;
  if (strategy === "greedy_pick_first_bucket") {
    return placements[0];
  } else if (strategy === "greedy_pick_random_bucket" || strategy === "genetic") {
    const r = ctx.prng();
    const idx = Math.floor(r * placements.length);
    return placements[idx];
  } else if (strategy === "manual") {
    throw new Error(`pickPlacement should not be used with strategy=${strategy}`);
  } else {
    const s = strategy;
    throw new Error(`Unknown strategy: ${strategy}`);
  }
}
function isNonEmpty(l) {
  return l.length > 0;
}
function convertToFit(ctx, bucketById) {
  const fit = {
    placements: Object.values(bucketById).flatMap(
      (b) => Array.from(b.objIds).map(
        (objId) => ({
          bucketId: b.id,
          objId
        })
      )
    ),
    constructedWithCtx: ctx
  };
  return fit;
}
function shuffled(rng, original) {
  const copy = [...original];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// src/ui/app.tsx
var App = () => {
  const objs = pool1;
  const buckets = [
    {
      id: "b1",
      n: 35,
      attrs: ["blue"],
      fuzzyReqs: []
    },
    {
      id: "b2",
      n: 35,
      attrs: ["blue", "striped"],
      fuzzyReqs: []
    }
  ];
  const fits = [
    {
      placements: [{ bucketId: "b3", objId: "o1" }],
      constructedWithCtx: {
        strategy: "manual"
      }
    },
    findFit(
      {
        strategy: "greedy_pick_first_bucket"
      },
      buckets,
      objs
    ),
    findFit(
      {
        strategy: "greedy_pick_random_bucket",
        prng: prng(10)
      },
      buckets,
      objs
    ),
    findFit(
      {
        strategy: "genetic",
        prng: prng(10)
      },
      buckets,
      objs
    )
  ];
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(BucketList, { buckets }), /* @__PURE__ */ React.createElement(ObjList, { objs }), /* @__PURE__ */ React.createElement(FitList, { buckets, objs, fits }));
};
var BucketList = ({ buckets }) => {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Buckets"), /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Id"), /* @__PURE__ */ React.createElement("th", null, "N"), /* @__PURE__ */ React.createElement("th", null, "Required attrs"))), /* @__PURE__ */ React.createElement("tbody", null, buckets.map((x) => /* @__PURE__ */ React.createElement("tr", { key: x.id }, /* @__PURE__ */ React.createElement("td", null, x.id), /* @__PURE__ */ React.createElement("td", null, x.n), /* @__PURE__ */ React.createElement("td", null, toAttrsDisplay(x.attrs)))))));
};
function toAttrsDisplay(attrs) {
  return attrs.length ? attrs.join() : "(no attrs)";
}
var ObjList = ({ objs }) => {
  const grouped = Object.entries(Object.groupBy(objs, (x) => toAttrsDisplay(x.attrs)));
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Objects"), /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("th", null, "Attrs"), /* @__PURE__ */ React.createElement("th", null, "Count"), /* @__PURE__ */ React.createElement("th", null, "Object ids"))), /* @__PURE__ */ React.createElement("tbody", null, grouped.map(([attrs, objs2]) => /* @__PURE__ */ React.createElement("tr", { key: attrs }, /* @__PURE__ */ React.createElement("td", null, attrs), /* @__PURE__ */ React.createElement("td", null, objs2?.length), /* @__PURE__ */ React.createElement("td", null, objs2?.map((x) => x.id).join(", ")))))));
};
function FitList({ buckets, objs, fits }) {
  const fitWithGrades = fits.map((x) => ({
    fit: x,
    grade: gradeFit(buckets, objs, x)
  }));
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", null, "Fits"), /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("th", null, "Construction strategy"), /* @__PURE__ */ React.createElement("th", null, "Verdict"), /* @__PURE__ */ React.createElement("th", null, "Score"), /* @__PURE__ */ React.createElement("th", null, "Additional info"), /* @__PURE__ */ React.createElement("th", null, "Fit placements")), /* @__PURE__ */ React.createElement("tbody", null, fitWithGrades.map(({ fit, grade }) => {
    const score = grade.verdict !== "invalid" ? grade.score.toFixed(2) : "";
    const extraInfo = toExtraInfo(fit, grade);
    const placementsByBucketId = Object.entries(
      Object.groupBy(fit.placements, (x) => x.bucketId)
    );
    return /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", null, fit.constructedWithCtx?.strategy), /* @__PURE__ */ React.createElement("td", null, grade.verdict === "complete" && "\u2705", grade.verdict === "invalid" && "\u274C", grade.verdict === "incomplete" && "\u26A0\uFE0F", "\xA0", grade.verdict), /* @__PURE__ */ React.createElement("td", null, score), /* @__PURE__ */ React.createElement("td", null, extraInfo), /* @__PURE__ */ React.createElement("td", null, /* @__PURE__ */ React.createElement("ul", null, placementsByBucketId.map(([bucketId, placements]) => /* @__PURE__ */ React.createElement("li", null, "Bucket ", bucketId, " contains ", placements?.length, " objects:", " ", placements?.map((x) => x.objId).join(", "))))));
  }))));
}
function toExtraInfo(fit, rc) {
  if (rc.verdict === "incomplete") {
    return rc.warnings.join();
  } else if (rc.verdict === "invalid") {
    return rc.errors.join();
  } else if (fit.additionalConstructionInfo) {
    return fit.additionalConstructionInfo;
  }
}

// src/ui/root.tsx
var root = createRoot(document.getElementById("app-root"));
root.render(/* @__PURE__ */ React2.createElement(App, null));
