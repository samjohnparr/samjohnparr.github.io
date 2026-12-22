// Edit the text here. The worked lesson assumes four trays and a gap of three rounds.
const lesson = {
  steps: ["Find a slip", "Test a rule", "Explain why", "Rebuild", "Check"],
  pair: [14, 26],
  clue: 22,
  exit: [35, 50],
  counts: [3, 4, 5, 6],
  max: 999,
  welcome:
    "At recess, you keep your numbered claim stub. A canteen helper files the matching order slip in A, then B, C, D and back to A, starting with 1. The printed number sets the tray even if a slip arrives late.",
  conjecture:
    "What has to be true for two slips to land together? Write your first idea before testing.",
  challenge:
    "Try two claims. “Any two even numbers go together.” “They must be exactly four apart.” Can you break each rule?",
  start:
    "In pairs, one person predicts and the other asks why. Swap after each step. Working alone? Write your reason before checking. Print your work before reloading. Reloading clears it.",
  goals: [
    "Predict the tray for a slip and describe the pattern in one tray.",
    "Explain why matching remainders and a difference of whole rounds mean the same thing.",
    "Use two clues to recover a tray count and test the rule in a new setup.",
  ],
  overview:
    "Grade 11 General Mathematics enrichment. Learners know division with remainder, integer subtraction and arithmetic patterns. Watch for confusion about zero, equality and how many answers a clue allows.",
  rationale: [
    [
      "Mathematics",
      "A column gives the terms of an arithmetic sequence. Its common difference counts the trays. Subtracting two terms removes their shared remainder.",
    ],
    [
      "Teaching",
      "Ask for a prediction before giving a rule. A single counterexample can change a claim. Two surviving notes let partners argue about what the evidence proves.",
    ],
    [
      "Technology",
      "Hold the slips fixed and vary the number of trays. The layout and remainders change together while the gap stays fixed. The trial log keeps the evidence available for discussion.",
    ],
  ],
};
