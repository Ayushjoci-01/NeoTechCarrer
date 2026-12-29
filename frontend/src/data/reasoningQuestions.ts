export interface ReasoningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export const REASONING_QUESTIONS: ReasoningQuestion[] = [
  {
    id: "rq-1",
    question: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
    options: ["38", "40", "42", "44"],
    correctIndex: 2,
  },
  {
    id: "rq-2",
    question: "If CAT is coded as 24 (3 + 1 + 20), what is the code for DOG?",
    options: ["24", "26", "28", "30"],
    correctIndex: 1,
  },
  {
    id: "rq-3",
    question: "A train 120m long passes a pole in 6 seconds. What is its speed?",
    options: ["15 m/s", "20 m/s", "25 m/s", "30 m/s"],
    correctIndex: 1,
  },
  {
    id: "rq-4",
    question: "Book : Reading :: Fork : ?",
    options: ["Drawing", "Writing", "Eating", "Stirring"],
    correctIndex: 2,
  },
  {
    id: "rq-5",
    question: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    correctIndex: 1,
  },
  {
    id: "rq-6",
    question: "Pointing to a boy, Riya said, 'He is the only son of my father.' How is Riya related to the boy?",
    options: ["Mother", "Aunt", "Sister", "Cousin"],
    correctIndex: 2,
  },
  {
    id: "rq-7",
    question: "Find the odd one out: 16, 25, 36, 48, 64",
    options: ["16", "25", "48", "64"],
    correctIndex: 2,
  },
  {
    id: "rq-8",
    question: "If 5 workers complete a task in 12 days, how many days will 10 workers take?",
    options: ["4 days", "6 days", "8 days", "24 days"],
    correctIndex: 1,
  },
  {
    id: "rq-9",
    question: "Complete the pattern: A, C, F, J, O, ?",
    options: ["T", "U", "V", "W"],
    correctIndex: 1,
  },
  {
    id: "rq-10",
    question: "A shopkeeper buys a pen for ₹40 and sells it for ₹50. What is the profit percentage?",
    options: ["20%", "25%", "30%", "15%"],
    correctIndex: 1,
  },
  {
    id: "rq-11",
    question: "If North becomes East, what does West become?",
    options: ["North", "South", "East", "North-West"],
    correctIndex: 0,
  },
  {
    id: "rq-12",
    question: "Find the missing number: 3, 9, 27, 81, ?",
    options: ["162", "210", "243", "324"],
    correctIndex: 2,
  },
];
