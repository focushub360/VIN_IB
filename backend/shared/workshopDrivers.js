'use strict';

const WORKSHOP_POSITIVE_L2_TO_L3 = {
  "Resolution of Problem": [
    "Resolving the reported issues in First Time Right",
    "Faster Resolution of issues",
    "Based on Past Experience"
  ],
  "Parts availability": ["Parts availability"],
  "Skilled Manpower": [
    "Works Manager",
    "Service Advisors",
    "Technicians",
    "Customer Care Executive"
  ],
  "Washing Quality": [
    "Proper Washing Done",
    "Proper Polishing Done",
    "Satisfied with Dry Wash"
  ],
  "Service Adviser Behavior": [
    "Well, Behaved",
    "Listened Attentively",
    "Politeness",
    "Groomed , Dressed Well"
  ],
  "Cost & Explanation": [
    "Reasonable Cost",
    "Jobs are explained",
    "Invoice Given & Explained"
  ],
  "Warranty Policy": [
    "Beyond Period Warranty Given",
    "Ease of Warranty Process",
    "Battery Warranty Given",
    "Tyre Warranty Given"
  ],
  "Waiting Time": [
    "Quick Job Card Opening",
    "Quick Delivery Process",
    "Quick Billing Process",
    "Delivered on Promised Time",
    "Quick Service Done"
  ],
  "Customer Lounge Amenities": [
    "Free Tea and Coffee Vending Machine",
    "Air-Conditioned Customer Lounge",
    "Television with Entertainment Channels",
    "High-Speed Free Wi-Fi Access",
    "Access to Magazines and Newspapers",
    "Comfortable and Spacious Seating"
  ],
  "Operating Hours": [
    "Sunday Opening",
    "After 7.00 PM Availability",
    "Before 09:00 AM Workshop Opening"
  ],
  "Workshop Facilities": [
    "Pick up & Drop",
    "Express Service",
    "Annual Maintenance Contract",
    "Roadside Assistance",
    "Live Streaming",
    "Paper Less Workshop",
    "Work in Progress Updates",
    "Refreshment at Lounge",
    "What's App Updates",
    "Clear Communication"
  ],
  "Payment Method": ["Easy of Payment Method available"],
  "Location": ["Convenience of Location (Capture Remarks)"]
};

const WORKSHOP_POSITIVE_L2_TO_COL = {
  "Resolution of Problem": "Resolution of Problem is good",
  "Parts availability": "Parts availability & quality",
  "Skilled Manpower": "Skilled Manpower is available in workshop",
  "Washing Quality": "Washing Quality (Applicable only for Asia)",
  "Service Adviser Behavior": "Happy with Service Adviser Behaviour",
  "Cost & Explanation": "Cost & Explanation was good",
  "Warranty Policy": "Warranty Policy is good",
  "Waiting Time": "Waiting Time was adequate",
  "Customer Lounge Amenities": "Satisfied with Customer Lounge Amenities",
  "Operating Hours": "Extension of Operating Hours is very supportive",
  "Workshop Facilities": "Workshop Facilities",
  "Payment Method": "Easy of Payment Method available",
  "Location": "Convenience of Location (Capture Remarks)"
};

const WORKSHOP_NEGATIVE_L2_TO_L3 = {
  "Resolution of Problem": [
    "Repetition of Issues since Last Service",
    "Repetition of issues since Purchase",
    "Facing New issues post Service",
    "Not resolving the said issues",
    "Based on Past Experience"
  ],
  "Parts availability": ["Part not available"],
  "Skilled Manpower": [
    "Works Manager",
    "Service Advisors",
    "Technicians",
    "Customer Care Executive"
  ],
  "Washing Quality": [
    "Polishing not done",
    "Not washed properly",
    "Not at all washed",
    "Not satisfied with Dry Wash"
  ],
  "Service Adviser Behavior": [
    "Behaving Rudely",
    "Not Listening",
    "Not giving proper Justification",
    "Not Groomed , Dressed Well"
  ],
  "Cost & Explanation": [
    "Over Charging",
    "More Additional Jobs Done",
    "Parts Costs are High",
    "Invoice Not Explained",
    "Invoice Not Given"
  ],
  "Warranty Policy": [
    "Warranty Not given in Warranty Period",
    "Asked Money for Warranty Replacement",
    "Battery Warranty Denied",
    "Tyre Warranty Denied"
  ],
  "Waiting Time": [
    "More waiting at Job Card opening",
    "More Waiting for Delivery Process",
    "More Waiting at Billing Process",
    "Not delivered on Promised Time",
    "High Time took for Service"
  ],
  "Customer Lounge Amenities": [
    "Free Tea and Coffee Vending Machine",
    "Air-Conditioned Customer Lounge",
    "Television with Entertainment Channels",
    "High-Speed Free Wi-Fi Access",
    "Access to Magazines and Newspapers",
    "Comfortable and Spacious Seating"
  ],
  "Operating Hours": [
    "Sunday Opening",
    "After 7.00 PM Availability",
    "Before 09:00 AM Workshop Opening"
  ],
  "Workshop Facilities": [
    "Pick up & Drop",
    "Express Service",
    "Annual Maintenance Contract",
    "Roadside Assistance",
    "Live Streaming",
    "Paper Less Workshop",
    "Work in Progress Updates",
    "Refreshment at Lounge",
    "What's App Updates",
    "Clear Communication"
  ],
  "Payment Method": ["Easy of Payment Method"]
};

const WORKSHOP_NEGATIVE_L2_TO_COL = {
  "Resolution of Problem": "Complaints not resolved",
  "Parts availability": "Parts availability issues Give names of three parts which were not available, with details.",
  "Skilled Manpower": "Improve Skilled Manpower",
  "Washing Quality": "Washing Quality (Applicable only for Asia)46",
  "Service Adviser Behavior": "Service Adviser Behaviour issues",
  "Cost & Explanation": "Not satisfied with Cost & Explanation",
  "Warranty Policy": "Warranty Policy issues",
  "Waiting Time": "Waiting Time is more",
  "Customer Lounge Amenities": "Improve Customer Lounge Amenities",
  "Operating Hours": "Extent the Operating Hours",
  "Workshop Facilities": "Improve Workshop Facilities",
  "Payment Method": "Easy of Payment Method"
};

const L2_STRONG_KEYWORDS = {
  "Resolution of Problem": ["resolut", "fix", "problem", "issue", "first time", "repetition", "resolved"],
  "Parts availability": ["part", "spare", "availability", "stock", "not available"],
  "Skilled Manpower": ["technician", "skilled", "mechanic", "manpower", "expert", "advisor skill"],
  "Washing Quality": ["wash", "polish", "clean"],
  "Service Adviser Behavior": ["adviser", "advisor", "behav", "listen", "polite", "attentive", "rude", "justif", "response", "communication"],
  "Cost & Explanation": ["price", "cost", "charge", "invoice", "explain", "bill", "overcharg", "billing"],
  "Warranty Policy": ["warranty", "guarantee"],
  "Waiting Time": ["wait", "delay", "fast", "quick", "speed", "time taken", "promised time", "job card", "delivery", "billing"],
  "Customer Lounge Amenities": ["lounge", "seating", "tv", "wifi", "coffee", "amenit", "comfort", "refreshment"],
  "Operating Hours": ["hour", "opening", "sunday", "pm", "am", "schedule", "extend"],
  "Workshop Facilities": ["facility", "facilities", "pick", "drop", "express", "roadside", "live stream", "paper less", "ac "],
  "Payment Method": ["payment", "cash", "card", "upi"],
  "Location": ["location", "place", "near", "convenien", "reach"]
};

// Whole-word matching for short/ambiguous tokens so e.g. "faster" does not match "fast"
// and "same"/"name" do not match "am", while stem keywords match prefixes.
const WHOLE_WORD_KEYWORDS = new Set(["fast", "am", "pm", "tv", "part", "pick"]);

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function categoryMentioned(verbatimLower, l2) {
  const kws = L2_STRONG_KEYWORDS[l2];
  if (!kws) return false;
  return kws.some(k => {
    if (WHOLE_WORD_KEYWORDS.has(k)) {
      return new RegExp(`\\b${escapeRegExp(k)}\\b`, 'i').test(verbatimLower);
    }
    if (k.includes(' ')) {
      return verbatimLower.includes(k);
    }
    return new RegExp(`\\b${escapeRegExp(k)}`, 'i').test(verbatimLower);
  });
}

function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Used only in Step 3 (exact L3 keyword match, >= 2 hits)
function keywordMatch(phraseLower, l3, l2) {
  const l2Lower = String(l2 || '').toLowerCase();
  if (l2Lower && phraseLower.includes(l2Lower)) return true;

  const kw = String(l3).toLowerCase()
    .replace(/[(),&']/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 &&
      !['done', 'given', 'with', 'from', 'that', 'this', 'into', 'your', 'have', 'more', 'very', 'good', 'well'].includes(w));

  if (kw.length === 0) return false;
  const hits = kw.filter(k => phraseLower.includes(k)).length;
  return (kw.length === 1 && hits === 1) || hits >= 2;
}

function lookupVerifiedAiValue(aiObj, l2, col) {
  if (!aiObj || typeof aiObj !== 'object' || Array.isArray(aiObj)) return '';
  const candidates = [aiObj[l2], aiObj[col]];
  for (const c of candidates) {
    if (typeof c === 'string') {
      const s = c.trim();
      if (s && !/^(?:[-—]+|none|nil|n\/?a|null|undefined)$/i.test(s)) return s;
    }
  }
  return '';
}

function isMeaningfulVerbatim(val) {
  if (val == null) return false;
  const s = String(val).trim();
  if (!s) return false;
  return !/^(?:[-—]+|none|nil|n\/?a|nothing|null|undefined)$/i.test(s);
}

/**
 * @param {object} row         fully-assembled row (must already contain 3a/3b/4 keys)
 * @param {number} index       row index for deterministic random
 * @param {object} aiPos       optional AI object: { [L2Name or ColName]: "phrase" }
 * @param {object} aiNeg       optional AI object: { [L2Name or ColName]: "phrase" }
 * @returns {{ positive: Record<string,string>, negative: Record<string,string> }}
 *          where keys are REAL Excel column names from OK..OW / OX..PL
 */
function mapWorkshopDrivers(row, index, aiPos, aiNeg) {
  const rng = mulberry32(index == null ? 42 : index + 1);
  const pos = {};
  const neg = {};

  const get = (keys) => {
    const out = [];
    for (const k of keys) {
      const v = row && row[k];
      if (isMeaningfulVerbatim(v)) {
        out.push(String(v).trim().toLowerCase());
      }
    }
    return out;
  };

  const v3a = get([
    '3a)1 Which experience you like the most to recommend Workshop / Dealer?',
    '3a)2 Which experience you like the most to recommend Workshop / Dealer?',
    '3a)3 Which experience you like the most to recommend Workshop / Dealer?'
  ]);

  const v3b = get([
    '3b)1 Can you please tell us if there are any expectation or areas of improvement you wish to experience in your workshop visit for Service?',
    '3b)2 Can you please tell us if there are any expectation or areas of improvement you wish to experience in your workshop visit for Service?',
    '3b)3 Can you please tell us if there are any expectation or areas of improvement you wish to experience in your workshop visit for Service?'
  ]);

  const v4 = get([
    '4)1 What are the main reasons for you have not recommend Workshop / Dealer?',
    '4)2 What are the main reasons for you have not recommend Workshop / Dealer?',
    '4)3 What are the main reasons for you have not recommend Workshop / Dealer?'
  ]);

  const negText = [...v3b, ...v4];

  const mapSection = (verbatims, l2ToL3, l2ToCol, aiMap, target) => {
    for (const [l2, l3List] of Object.entries(l2ToL3)) {
      const col = l2ToCol[l2];
      if (!col || !Array.isArray(l3List) || l3List.length === 0) continue;

      // Step 4: Empty verbatims -> random fill
      if (verbatims.length === 0) {
        target[col] = l3List[Math.floor(rng() * l3List.length)];
        continue;
      }

      const mentioned = verbatims.some(phrase => categoryMentioned(phrase, l2));

      // Step 1: Category keyword match in a verbatim -> first L3 phrase
      if (mentioned) {
        target[col] = l3List[0];

        // Step 2: AI value, verified by categoryMentioned
        const aiVal = lookupVerifiedAiValue(aiMap, l2, col);
        if (aiVal) {
          target[col] = aiVal;
        }
        continue;
      }

      // Step 3: Exact L3 keyword match (2+ hits)
      let hit = null;
      for (const phrase of verbatims) {
        for (const l3 of l3List) {
          if (keywordMatch(phrase, l3, l2)) {
            hit = l3;
            break;
          }
        }
        if (hit) break;
      }
      if (hit) {
        target[col] = hit;
      }
      // Step 5: Verbatims present but nothing matched -> leave col blank
    }
  };

  mapSection(v3a, WORKSHOP_POSITIVE_L2_TO_L3, WORKSHOP_POSITIVE_L2_TO_COL, aiPos, pos);
  mapSection(negText, WORKSHOP_NEGATIVE_L2_TO_L3, WORKSHOP_NEGATIVE_L2_TO_COL, aiNeg, neg);

  return { positive: pos, negative: neg };
}

module.exports = {
  WORKSHOP_POSITIVE_L2_TO_L3,
  WORKSHOP_POSITIVE_L2_TO_COL,
  WORKSHOP_NEGATIVE_L2_TO_L3,
  WORKSHOP_NEGATIVE_L2_TO_COL,
  L2_STRONG_KEYWORDS,
  categoryMentioned,
  keywordMatch,
  mapWorkshopDrivers,
  mulberry32
};
