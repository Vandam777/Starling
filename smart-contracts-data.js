(function () {
  var TYPES = [
    {
      id: "escrow",
      label: "Escrow contract",
      summary:
        "Locks payment until both sides confirm the deal is complete. Funds sit in the contract until delivery or terms are verified, then release to the seller.",
      bestFor: "Freelance hires, custom orders, and any deal where neither side wants to pay first.",
      howItWorks:
        "The buyer deposits funds. The seller delivers work or goods. Once the buyer confirms — or a neutral rule resolves a dispute — the contract pays out.",
      vsOthers:
        "Use escrow when two parties need a trusted middle step. Choose multisig for shared team wallets, or conditional vaults when release depends on team votes rather than a single buyer sign-off.",
    },
    {
      id: "time-vault",
      label: "Time Vaults",
      summary:
        "Locks funds until a specific date or time arrives. No votes, proofs, or milestones — the clock alone controls release.",
      bestFor: "Scheduled bonuses, delayed payouts, savings goals, and timed treasury holds.",
      howItWorks:
        "Deposit once, set an unlock date, and the contract releases automatically when that time passes.",
      vsOthers:
        "Simpler than conditional vaults (no rules beyond time) and staged release (one date, not multiple phases). Pair with vesting if funds should trickle out over months instead of unlocking all at once.",
    },
    {
      id: "conditional-vault",
      label: "Conditional vaults",
      summary:
        "Holds team funds until release conditions are met — such as a vote threshold, checklist, or external signal.",
      bestFor: "Shared treasuries, grants, and purchases that need group approval before money moves.",
      howItWorks:
        "Members deposit into the vault. Outbound transfers stay blocked until the configured condition (for example, 2/3 of votes) is satisfied.",
      vsOthers:
        "Broader than escrow (group rules, not just buyer/seller). Use multisig when every transfer needs multiple signatures instead of a single vote tally.",
    },
    {
      id: "inheritance-tod",
      label: "Inheritance (ToD)",
      summary:
        "Transfer-on-death: names beneficiaries who receive assets when the owner is verified deceased or incapacitated.",
      bestFor: "Succession planning, family estates, and backup access for key team wallets.",
      howItWorks:
        "The owner funds the contract and lists beneficiaries. When a verified death or incapacity event occurs, assets route to the named recipients.",
      vsOthers:
        "Only for long-term succession — not day-to-day spending. For active team treasuries use multisig or conditional vaults instead.",
    },
    {
      id: "staged-release",
      label: "Staged release",
      summary:
        "Unlocks funds in planned phases as milestones are hit — not all at once, not on a simple timer alone.",
      bestFor: "Project funding, construction phases, and vendor contracts tied to deliverables.",
      howItWorks:
        "Define stages with amounts and triggers. Each stage releases its slice when its milestone is confirmed.",
      vsOthers:
        "More granular than a single time vault. Unlike vesting, stages are usually discrete lumps tied to deliverables rather than a smooth earning curve.",
    },
    {
      id: "vesting",
      label: "Vesting Logic",
      summary:
        "Gradually releases ownership or funds over a schedule so recipients earn access over time.",
      bestFor: "Employee equity, contributor rewards, and long-term alignment with your team.",
      howItWorks:
        "Set a vesting curve (cliff, linear, or custom). Recipients claim more as time or contribution milestones accrue.",
      vsOthers:
        "Best for ongoing earning, not one-off purchases. Use staged release for project milestones; use time vault for a single future unlock date.",
    },
    {
      id: "multisig",
      label: "Multisig (Shared Control)",
      summary:
        "Requires multiple authorized signers to approve every outgoing transfer — no single person can move funds alone.",
      bestFor: "Team treasuries, board wallets, and any pool where shared control prevents unilateral spending.",
      howItWorks:
        "Configure M-of-N signers. Any withdrawal must collect the required signatures on-chain before funds leave.",
      vsOthers:
        "Strongest shared-control option. Conditional vaults add vote-weight rules on top; multisig focuses purely on co-signer approval.",
    },
    {
      id: "proof-gated",
      label: "Covenant",
      summary:
        "A destruction chamber: every member can stake cash and medallions. Keep the agreement and the stake is returned; fail it and a majority vote burns the stake.",
      bestFor: "Accountability pacts, performance bonds, and any promise where the penalty for breaking faith is losing the stake.",
      howItWorks:
        "Members deposit Kaspa and medallions into the covenant. The team votes yes or no on whether each member kept their end. Majority yes returns the stake automatically. Majority no permanently burns it.",
      vsOthers:
        "Unlike escrow or the team vault, this contract is built to destroy holdings — not to pay a counterparty. Nothing leaves as a payout; it is either returned to the depositor or burnt.",
    },
  ];

  var COMPARISON = [
    {
      question: "Pay a freelancer when work is done?",
      pick: "escrow",
      note: "Buyer and seller both protected until delivery is confirmed.",
    },
    {
      question: "Team treasury — no one spends alone?",
      pick: "multisig",
      note: "Every outbound transfer needs multiple signatures.",
    },
    {
      question: "Release funds after a team vote?",
      pick: "conditional-vault",
      note: "Vote thresholds gate withdrawals from a shared pool.",
    },
    {
      question: "Pay on a fixed future date?",
      pick: "time-vault",
      note: "One date unlocks everything — no extra rules.",
    },
    {
      question: "Fund a project in phases?",
      pick: "staged-release",
      note: "Each milestone unlocks the next slice of funds.",
    },
    {
      question: "Reward members over months?",
      pick: "vesting",
      note: "Ownership or funds accrue on a schedule.",
    },
    {
      question: "Pass assets to beneficiaries later?",
      pick: "inheritance-tod",
      note: "Transfer-on-death after a verified event.",
    },
    {
      question: "Stake funds that burn if someone breaks a promise?",
      pick: "proof-gated",
      note: "Majority no vote destroys the member's cash and medallions.",
    },
  ];

  window.StarlingSmartContracts = {
    guideUrl: "smart-contracts.html",
    types: TYPES,
    comparison: COMPARISON,
    getTypeById: function (id) {
      for (var i = 0; i < TYPES.length; i++) {
        if (TYPES[i].id === id) return TYPES[i];
      }
      return null;
    },
    guideLink: function (typeId) {
      var url = "smart-contracts.html";
      try {
        if (window.location.search) url += window.location.search;
      } catch (err) {
        /* ignore */
      }
      if (typeId) url += "#" + encodeURIComponent(typeId);
      return url;
    },
  };
})();
