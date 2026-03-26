type DetectedChange = {
  changeType: "pricing" | "cta" | "messaging";
  oldValue: string;
  newValue: string;
  importance: number;
};

const PRICE_REGEX = /(\$|usd|eur|gbp)\s?\d+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?\s?(?:\/mo|\/month|per month|monthly|yearly|\/year)/gi;
const CTA_REGEX =
  /\b(start free trial|free trial|book demo|request demo|contact sales|get started|sign up|try now|buy now)\b/gi;

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function uniqueMatches(text: string, regex: RegExp): string[] {
  const matches = text.match(regex) ?? [];
  return Array.from(new Set(matches.map((m) => m.toLowerCase().trim())));
}

function toSetDiff(a: string[], b: string[]) {
  const aSet = new Set(a);
  const bSet = new Set(b);
  const removed = a.filter((x) => !bSet.has(x));
  const added = b.filter((x) => !aSet.has(x));
  return { removed, added };
}

export function detectChanges(
  oldContent: string,
  newContent: string
): DetectedChange[] {
  const oldText = normalize(oldContent);
  const newText = normalize(newContent);
  const changes: DetectedChange[] = [];

  if (oldText === newText) return changes;

  // Pricing changes: compare simple price-like tokens.
  const oldPrices = uniqueMatches(oldText, PRICE_REGEX);
  const newPrices = uniqueMatches(newText, PRICE_REGEX);
  const priceDiff = toSetDiff(oldPrices, newPrices);
  if (priceDiff.removed.length > 0 || priceDiff.added.length > 0) {
    changes.push({
      changeType: "pricing",
      oldValue: priceDiff.removed.join(", ") || "(none)",
      newValue: priceDiff.added.join(", ") || "(none)",
      importance: 9,
    });
  }

  // CTA changes: compare common conversion phrases.
  const oldCtas = uniqueMatches(oldText, CTA_REGEX);
  const newCtas = uniqueMatches(newText, CTA_REGEX);
  const ctaDiff = toSetDiff(oldCtas, newCtas);
  if (ctaDiff.removed.length > 0 || ctaDiff.added.length > 0) {
    changes.push({
      changeType: "cta",
      oldValue: ctaDiff.removed.join(", ") || "(none)",
      newValue: ctaDiff.added.join(", ") || "(none)",
      importance: 7,
    });
  }

  // Messaging changes: broad fallback when text changed.
  if (oldText !== newText) {
    const oldPreview = oldText.slice(0, 200);
    const newPreview = newText.slice(0, 200);

    if (oldPreview !== newPreview) {
      changes.push({
        changeType: "messaging",
        oldValue: oldPreview,
        newValue: newPreview,
        importance: 5,
      });
    }
  }

  return changes;
}
