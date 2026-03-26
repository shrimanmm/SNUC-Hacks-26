type MockInsight = {
  summary: string;
  reasoning: string;
  recommendation: string;
};

export function generateMockInsight(
  changeType: string,
  oldValue: string,
  newValue: string
): MockInsight {
  const type = changeType.toLowerCase().trim();

  if (type === "pricing") {
    return {
      summary: "The competitor appears to have updated its pricing strategy.",
      reasoning: `Pricing moved from "${oldValue}" to "${newValue}", which may signal a shift in target segment, value positioning, or revenue goals.`,
      recommendation:
        "Review your current pricing tiers and messaging to ensure your value proposition remains competitive for the same audience.",
    };
  }

  if (type === "messaging") {
    return {
      summary: "The competitor appears to have changed its core messaging and positioning.",
      reasoning: `Messaging changed from "${oldValue}" to "${newValue}", which suggests they are testing a new narrative to attract or reframe their ideal customer.`,
      recommendation:
        "Audit your homepage messaging clarity and differentiation, then test one stronger positioning angle in your top funnel pages.",
    };
  }

  if (type === "cta") {
    return {
      summary: "The competitor appears to have changed its conversion strategy.",
      reasoning: `CTA changed from "${oldValue}" to "${newValue}", indicating a possible attempt to improve click-through or lead quality.`,
      recommendation:
        "Test CTA variants aligned to user intent and track conversion rate changes across key landing pages.",
    };
  }

  return {
    summary: "A strategic competitor update was detected.",
    reasoning: `The change from "${oldValue}" to "${newValue}" may reflect an adjustment in go-to-market priorities.`,
    recommendation:
      "Monitor this competitor over the next few snapshots and validate whether a response is needed in your messaging, pricing, or funnel.",
  };
}
