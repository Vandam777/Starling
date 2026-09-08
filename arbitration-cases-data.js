(function (global) {
  /** Published arbitration case filings for The Commons. */
  var PUBLISHED_CASES = [
    {
      id: "case-sc-2824",
      caseNumber: "SC-2824",
      panelName: "Starling Council",
      expertise: "Software & SaaS",
      caseType: "Contract dispute",
      amountKas: 18400,
      status: "Ruled",
      title: "Demand for prorated refund — cancelled SaaS seats",
      subtitle:
        "I am filing this claim on behalf of Northline Ops Collective against LedgerCloud Inc.",
      publishedAt: "2026-05-12",
      views: 12440,
      likes: 682,
      comments: 29,
      parties: {
        claimant: "Northline Ops Collective",
        respondent: "LedgerCloud Inc.",
      },
      summary:
        "Two months into our annual SaaS contract, we removed twelve unused seats that were never provisioned. Our order form expressly allows mid-term seat reductions with a prorated credit. LedgerCloud refused and pointed only to a blanket no-refund clause in the master agreement. We ask this panel to order a prorated refund of the unused seats from the reduction date through the end of the paid term.",
      issues: [
        "Whether mid-term seat reductions trigger a refund under the signed order form",
        "How billing logs should be weighed against a blanket no-refund policy",
        "Whether unused seats that were never provisioned count as delivered service",
      ],
      documents: [
        { name: "Master subscription agreement", kind: "PDF", group: "Contract" },
        { name: "Order form — seat schedule", kind: "PDF", group: "Contract" },
        { name: "Billing and invoice log", kind: "CSV", group: "Evidence" },
        { name: "Seat provisioning export", kind: "CSV", group: "Evidence" },
        { name: "Claimant statement of claim", kind: "PDF", group: "Filings" },
        { name: "Respondent answer", kind: "PDF", group: "Filings" },
      ],
      ruling: {
        outcome: "Partial refund awarded",
        date: "2026-05-12",
        text:
          "The panel finds the order form’s mid-term reduction clause controls over the general no-refund language in the master agreement. LedgerCloud must refund the unused portion of the twelve seats from the reduction date through the end of the paid term, less a 5% administrative fee disclosed in the order form. No other damages are awarded.",
      },
    },
    {
      id: "case-sc-2818",
      caseNumber: "SC-2818",
      panelName: "Mercantile Review Panel",
      expertise: "Business & supply",
      caseType: "Goods & delivery",
      amountKas: 6200,
      status: "Ruled",
      title: "Claim for cash refund — short-shipped pallet order",
      subtitle:
        "I am filing for Cherry Gardens Bulk Co-op against Riverbend Wholesale.",
      publishedAt: "2026-04-28",
      views: 9860,
      likes: 511,
      comments: 18,
      parties: {
        claimant: "Cherry Gardens Bulk Co-op",
        respondent: "Riverbend Wholesale",
      },
      summary:
        "We prepaid for one full pallet of dry goods. What arrived was short by roughly 30%. Riverbend offered store credit only. We paid cash for a complete order and for freight on goods we never received. We ask for a cash refund of the missing goods and a proportional return of the freight charge.",
      issues: [
        "Whether a short shipment requires cash refund or may be remedied with credit",
        "Allocation of freight costs when delivery is incomplete",
        "Evidence standard for proving ordered versus delivered quantities",
      ],
      documents: [
        { name: "Purchase order", kind: "PDF", group: "Contract" },
        { name: "Prepaid invoice", kind: "PDF", group: "Evidence" },
        { name: "Delivery receipt and photos", kind: "ZIP", group: "Evidence" },
        { name: "Warehouse count sheet", kind: "PDF", group: "Evidence" },
        { name: "Demand letter", kind: "PDF", group: "Filings" },
      ],
      ruling: {
        outcome: "Partial refund and credit",
        date: "2026-04-28",
        text:
          "Riverbend must refund 30% of the prepaid goods price in cash within ten days and issue a credit equal to the proportional freight charge. Future shortfalls under this supplier relationship must be disclosed before unloading, or the buyer may refuse the shipment.",
      },
    },
    {
      id: "case-sc-2810",
      caseNumber: "SC-2810",
      panelName: "Labor & Schedule Board",
      expertise: "Labor",
      caseType: "Wage claim",
      amountKas: 9750,
      status: "Ruled",
      title: "Claim for unpaid weekend premium differentials",
      subtitle:
        "I am filing this claim for the Shift Steward Committee against Atlas Fulfillment Hub.",
      publishedAt: "2026-04-03",
      views: 15120,
      likes: 894,
      comments: 41,
      parties: {
        claimant: "Shift Steward Committee",
        respondent: "Atlas Fulfillment Hub",
      },
      summary:
        "For six consecutive weeks our members worked weekend shifts without the premium posted on the site compensation bulletin. Management now says the premium applies only to overtime hours. That is not what the bulletin says. We ask for back-pay of the weekend premium on all Saturday and Sunday hours worked in that period.",
      issues: [
        "Whether weekend premium applies to all weekend hours or only overtime",
        "Effect of posted bulletin versus handbook language",
        "Back-pay calculation window",
      ],
      documents: [
        { name: "Compensation bulletin", kind: "PDF", group: "Policy" },
        { name: "Employee handbook excerpt", kind: "PDF", group: "Policy" },
        { name: "Time and attendance export", kind: "CSV", group: "Evidence" },
        { name: "Schedule screenshots", kind: "ZIP", group: "Evidence" },
        { name: "Claim filing", kind: "PDF", group: "Filings" },
      ],
      ruling: {
        outcome: "Premium back-pay awarded",
        date: "2026-04-03",
        text:
          "The posted compensation bulletin governs. Atlas must pay the weekend premium on all hours worked on Saturday and Sunday for the six-week period, with interest at the contract rate. Going forward, schedule postings must restate the premium clearly.",
      },
    },
    {
      id: "case-sc-2803",
      caseNumber: "SC-2803",
      panelName: "Starling Council",
      expertise: "Consumer & markets",
      caseType: "Consumer refund",
      amountKas: 185,
      status: "Ruled",
      title: "Demand for booth fee refund — cancelled market day",
      subtitle:
        "I am filing as Northside Bake Stall against Riverside Saturday Market.",
      publishedAt: "2026-03-19",
      views: 7420,
      likes: 398,
      comments: 14,
      parties: {
        claimant: "Northside Bake Stall",
        respondent: "Riverside Saturday Market",
      },
      summary:
        "Organizers cancelled the market for severe weather less than twelve hours before opening. I had already paid my booth fee and prepared perishable inventory. Their posted weather policy promises a full fee refund for cancellations inside twenty-four hours. I ask for that full booth-fee refund.",
      issues: [
        "Refund rights under weather-cancellation policy",
        "Whether preparation costs are recoverable",
        "Notice timing required for fee forfeiture",
      ],
      documents: [
        { name: "Vendor agreement", kind: "PDF", group: "Contract" },
        { name: "Posted weather policy", kind: "PDF", group: "Policy" },
        { name: "Cancellation notice thread", kind: "TXT", group: "Comms" },
        { name: "Booth fee receipt", kind: "PDF", group: "Evidence" },
      ],
      ruling: {
        outcome: "Full booth fee refunded",
        date: "2026-03-19",
        text:
          "Under the posted notice policy, cancellations within 24 hours entitle vendors to a full booth-fee refund. Preparation costs are not recoverable under this agreement. The market must refund the fee within five business days.",
      },
    },
    {
      id: "case-sc-2796",
      caseNumber: "SC-2796",
      panelName: "Digital Commerce Panel",
      expertise: "Software",
      caseType: "Digital purchase",
      amountKas: 42,
      status: "Ruled",
      title: "Demand for refund — failed in-app plugin unlock",
      subtitle: "I am filing this claim against Studio Nest Apps.",
      publishedAt: "2026-02-27",
      views: 11005,
      likes: 603,
      comments: 22,
      parties: {
        claimant: "Maya R.",
        respondent: "Studio Nest Apps",
      },
      summary:
        "I paid for a plugin unlock that never appeared in my account. I opened support tickets and waited nine days with no useful reply. My store receipt shows payment; their activation logs show no successful unlock. I ask for a full refund through the original payment channel.",
      issues: [
        "Whether failed activation warrants a full refund",
        "Support response time as evidence of non-delivery",
        "Chargeback versus in-platform refund remedy",
      ],
      documents: [
        { name: "App store receipt", kind: "PDF", group: "Evidence" },
        { name: "Activation server log", kind: "TXT", group: "Evidence" },
        { name: "Support ticket export", kind: "PDF", group: "Comms" },
        { name: "Terms of service excerpt", kind: "PDF", group: "Contract" },
      ],
      ruling: {
        outcome: "Full refund ordered",
        date: "2026-02-27",
        text:
          "Payment without successful activation constitutes non-delivery. Studio Nest must issue a full refund through the original payment channel within seven days and confirm account credit clearance to the claimant in writing.",
      },
    },
  ];

  function getPublishedCases() {
    return PUBLISHED_CASES.slice().sort(function (a, b) {
      return String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""));
    });
  }

  function getCaseById(id) {
    if (!id) return null;
    var key = String(id);
    return (
      PUBLISHED_CASES.find(function (row) {
        return row.id === key || row.caseNumber === key;
      }) || null
    );
  }

  function caseStoryUrl(caseItem) {
    if (!caseItem) return "arbitration-stories.html";
    return (
      "arbitration-case-story.html?case=" +
      encodeURIComponent(caseItem.id || caseItem.caseNumber || "")
    );
  }

  global.StarlingArbitrationCases = {
    PUBLISHED_CASES: PUBLISHED_CASES,
    getPublishedCases: getPublishedCases,
    getCaseById: getCaseById,
    caseStoryUrl: caseStoryUrl,
  };
})(typeof window !== "undefined" ? window : this);
