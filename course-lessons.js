const courseLessons = [
  [
    {
      "title": "Introduction to AI",
      "objective": "Distinguish rule-based software, machine learning, and generative AI.",
      "question": "Which feature is generative?",
      "choices": [
        "A fixed calendar reminder",
        "A filter that labels spam",
        "An assistant that drafts a reply"
      ],
      "answer": 2,
      "feedback": "Drafting creates new text. Reminders apply a rule and spam filters predict a category."
    },
    {
      "title": "How AI Works",
      "objective": "Explain training, inference, tokens, and context using a practical example.",
      "question": "What helps the assistant answer a question about a particular memo?",
      "choices": [
        "Include the relevant excerpt in the prompt",
        "Ask the model to retrain itself",
        "Increase the answer length"
      ],
      "answer": 0,
      "feedback": "The excerpt provides evidence inside the current context."
    },
    {
      "title": "Capabilities and Limitations",
      "objective": "Decide what an AI assistant can draft and what you need to verify.",
      "question": "A convincing citation cannot be found. What should you do?",
      "choices": [
        "Leave it in",
        "Flag it as unverified and replace or remove it",
        "Ask for more confident wording"
      ],
      "answer": 1,
      "feedback": "A citation only supports a claim when the source is retrievable and backs it up."
    },
    {
      "title": "AI Safety, Privacy and Responsible Use",
      "objective": "Choose what information you can share and where review is needed.",
      "question": "Which input is suitable for practice in a general AI assistant?",
      "choices": [
        "A private customer export",
        "An API key",
        "A fictional support ticket"
      ],
      "answer": 2,
      "feedback": "Fictional material lets you practice without exposing private information."
    },
    {
      "title": "AI Ecosystem Introduction",
      "objective": "Choose a tool based on its capabilities and the evidence the task requires.",
      "question": "What matters most when selecting a tool for document research?",
      "choices": [
        "Whether you can trace important claims to the source",
        "Whether its answers are longest",
        "Whether its interface looks most polished"
      ],
      "answer": 0,
      "feedback": "Traceability lets you confirm that the answer matches the document."
    }
  ],
  [
    {
      "title": "Prompting Basics",
      "objective": "Give the assistant a clear task and enough context to start.",
      "question": "What makes a revised prompt easier to follow?",
      "choices": [
        "A clear deliverable and audience",
        "A longer greeting",
        "A request to be creative without context"
      ],
      "answer": 0,
      "feedback": "The deliverable and audience set a concrete target."
    },
    {
      "title": "Anatomy of an Effective Prompt",
      "objective": "Combine task, context, constraints, and output format.",
      "question": "The notes omit a deadline. What should the prompt ask for?",
      "choices": [
        "An estimated deadline",
        "A missing-value label",
        "A blank action log"
      ],
      "answer": 1,
      "feedback": "Labeling the gap makes it easy to follow up without inventing a date."
    },
    {
      "title": "Advanced Prompting Techniques",
      "objective": "Use examples and break difficult requests into reviewable stages.",
      "question": "How should you handle a complex request with important facts?",
      "choices": [
        "Combine everything into one opaque step",
        "Ask for a polished answer and skip review",
        "Make the intermediate results available for review"
      ],
      "answer": 2,
      "feedback": "Reviewable stages make mistakes easier to find and correct."
    },
    {
      "title": "Prompting Across Applications",
      "objective": "Adapt the same task to different inputs and interfaces.",
      "question": "What should an assistant do when a value in an image is unreadable?",
      "choices": [
        "Mark it as illegible",
        "Guess the most likely number",
        "Infer it from the title"
      ],
      "answer": 0,
      "feedback": "Labeling uncertainty prevents a guess from entering the result as data."
    },
    {
      "title": "Prompt Discovery and Evaluation",
      "objective": "Compare prompt versions using the same inputs and criteria.",
      "question": "Which comparison best isolates the effect of one changed instruction?",
      "choices": [
        "Different inputs and models",
        "Same inputs and rubric",
        "Choose the most polished answer"
      ],
      "answer": 1,
      "feedback": "Holding the other variables steady lets you see what changed."
    },
    {
      "title": "Reusable Prompt Systems",
      "objective": "Save a prompt template that someone else can test and use.",
      "question": "What makes a saved prompt reusable?",
      "choices": [
        "A copied chat with no instructions",
        "A title only",
        "Placeholders, a sample, and review criteria"
      ],
      "answer": 2,
      "feedback": "Those parts explain how to supply inputs and judge the result."
    }
  ],
  [
    {
      "title": "Your AI Personal Assistant",
      "objective": "Identify repeatable work where AI can provide a useful draft.",
      "question": "Which task makes a good first pilot?",
      "choices": [
        "Drafting actions from sample notes",
        "Approving expenses automatically",
        "Sending all replies without review"
      ],
      "answer": 0,
      "feedback": "The draft is bounded and you can verify it against the notes."
    },
    {
      "title": "Communication and Office Work",
      "objective": "Draft office communication with accurate facts and an appropriate tone.",
      "question": "A draft adds an unsupported delivery promise. What should you do?",
      "choices": [
        "Send it",
        "Remove or verify it before sending",
        "Change the tone only"
      ],
      "answer": 1,
      "feedback": "The promise affects expectations and needs an authoritative source."
    },
    {
      "title": "Planning and Organisation",
      "objective": "Turn messy notes into a realistic plan with dependencies.",
      "question": "How should a proposed deadline without an owner’s confirmation be marked?",
      "choices": [
        "Final",
        "Already complete",
        "Provisional"
      ],
      "answer": 2,
      "feedback": "A provisional label shows that the team still needs confirmation."
    },
    {
      "title": "Everyday Problem-Solving",
      "objective": "Use AI to generate alternatives and compare their trade-offs.",
      "question": "What makes an AI suggestion easier to evaluate?",
      "choices": [
        "Clear criteria and a small test",
        "A single confident recommendation",
        "No assumptions listed"
      ],
      "answer": 0,
      "feedback": "Criteria and a test give you evidence for the decision."
    },
    {
      "title": "Specialised Productivity Tools",
      "objective": "Choose between a general assistant and a tool built into the workflow.",
      "question": "What should you check before linking a tool to a team calendar?",
      "choices": [
        "The default color theme",
        "Access permissions and whether the integration is approved",
        "The maximum answer length"
      ],
      "answer": 1,
      "feedback": "A calendar can contain private information and the integration may have broader access than the task needs."
    },
    {
      "title": "Measuring Productivity",
      "objective": "Measure preparation, checking, and rework as part of time saved.",
      "question": "Which time should be compared with the manual baseline in the example?",
      "choices": [
        "2 minutes",
        "12 minutes",
        "20 minutes"
      ],
      "answer": 2,
      "feedback": "The complete assisted task includes preparation, drafting, and review."
    }
  ],
  [
    {
      "title": "AI-Powered Research",
      "objective": "Turn a broad topic into a bounded question and source plan.",
      "question": "What makes a research question easier to verify?",
      "choices": [
        "A defined scope and specified sources",
        "No time limits or source rules",
        "An answer that reads confidently"
      ],
      "answer": 0,
      "feedback": "A defined scope tells you which evidence belongs in the answer."
    },
    {
      "title": "Academic and Scientific Research",
      "objective": "Read summaries alongside the methods, findings, and limitations.",
      "question": "What is a good first step when two papers disagree?",
      "choices": [
        "Average their conclusions",
        "Compare designs, populations, and measures",
        "Keep only the newer paper"
      ],
      "answer": 1,
      "feedback": "Differences in design and measurement can explain apparently conflicting results."
    },
    {
      "title": "Documents and Files",
      "objective": "Extract information with traceable page or section references.",
      "question": "What should you do when two files give different deadlines?",
      "choices": [
        "Invent a compromise date",
        "Use whichever is shorter",
        "Record both deadlines with source and edition"
      ],
      "answer": 2,
      "feedback": "Keeping both sources visible makes it possible to resolve the discrepancy."
    },
    {
      "title": "AI Data Analysis",
      "objective": "Validate the data and reproduce important calculations.",
      "question": "What should you confirm before interpreting a conversion rate?",
      "choices": [
        "Its denominator and period",
        "Whether the chart is colorful",
        "Whether counts sound large"
      ],
      "answer": 0,
      "feedback": "Percentages are meaningful only when their denominator and period are clear."
    },
    {
      "title": "Knowledge Management and Extraction",
      "objective": "Turn verified findings into a record others can update.",
      "question": "How should a claim with missing evidence be recorded?",
      "choices": [
        "As confirmed",
        "As unverified with notes on what was checked",
        "With a citation you have not opened"
      ],
      "answer": 1,
      "feedback": "The status tells readers which claims still need evidence."
    }
  ]
];
