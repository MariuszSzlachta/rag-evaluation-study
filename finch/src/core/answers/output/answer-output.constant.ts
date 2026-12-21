export const ANSWER_OUTPUT = Object.freeze({
  statuses: Object.freeze({
    answered: "answered",
    conflict: "conflict",
    notEstablished: "not-established",
  } as const),
  limits: Object.freeze({
    claims: 12,
    conflicts: 6,
    evidenceIds: 15,
    claimCharacters: 1200,
    claimIdCharacters: 32,
    evidenceIdCharacters: 80,
  }),
  keys: Object.freeze({
    output: Object.freeze(["status", "claims", "conflicts"]),
    claim: Object.freeze(["claimId", "text", "evidenceIds"]),
    conflict: Object.freeze(["leftClaimId", "rightClaimId"]),
  }),
  errors: Object.freeze({
    json: "INVALID_ANSWER_JSON",
    structure: "INVALID_ANSWER_OUTPUT",
    support: "INVALID_ANSWER_CITATION_BINDING",
    status: "INCONSISTENT_ANSWER_STATUS",
  }),
} as const);
