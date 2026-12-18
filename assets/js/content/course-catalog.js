// Course titles, levels, modules and projects from the DGIT proposed curriculum.
const courseCatalog = [
  {
    "id": 1,
    "title": "AI Fundamentals & Responsible Use",
    "format": "self-paced",
    "level": "Beginner",
    "description": "Introduce AI, how it works, major AI technologies and applications, capabilities and limitations, and the fundamentals of safe and responsible use.",
    "modules": [
      {
        "title": "Introduction to AI",
        "topics": "AI versus traditional software; narrow AI and general AI concepts; machine learning, deep learning and generative AI; large language models; everyday AI applications.",
        "tools": "ChatGPT, Gemini, Claude, Copilot"
      },
      {
        "title": "How AI Works",
        "topics": "Models, training and inference; tokens and context windows; parameters at a high level; multimodal AI; distinguishing the model from the application."
      },
      {
        "title": "Capabilities and Limitations",
        "topics": "Hallucinations, bias, reasoning limitations, knowledge cut-offs, uncertainty and why important outputs must be verified."
      },
      {
        "title": "AI Safety, Privacy and Responsible Use",
        "topics": "Sensitive information and confidentiality; data retention; permissions; copyright and intellectual property; deepfakes and scams; responsible AI use."
      },
      {
        "title": "AI Ecosystem Introduction",
        "topics": "Explore general assistants, research tools, document intelligence, writing, presentations, images, video, coding, automation and marketing.",
        "tools": "Tool-directory exploration"
      }
    ],
    "project": "Create an AI Reality Check guide containing five tools and their use cases, a simple explanation of how AI works, examples of hallucinations and limitations, a personal safety checklist, and responsible-use recommendations.",
    "projectTitle": "AI Reality Check guide"
  },
  {
    "id": 2,
    "title": "Prompt Engineering & Communicating with AI",
    "format": "self-paced",
    "level": "Beginner to Intermediate",
    "description": "Learn to communicate clearly with AI, provide useful context, refine outputs, build reusable prompts and create repeatable prompting systems.",
    "modules": [
      {
        "title": "Prompting Basics",
        "topics": "Instructions, clarity, context, objectives, constraints and output formats; identify weak versus effective prompts."
      },
      {
        "title": "Anatomy of an Effective Prompt",
        "topics": "Task, role, context, examples, boundaries, tone, structure, audience and reference material."
      },
      {
        "title": "Advanced Prompting Techniques",
        "topics": "Zero-shot and few-shot prompting; task decomposition; prompt chaining; iterative refinement; critique-and-revise loops; asking AI to help improve prompts."
      },
      {
        "title": "Prompting Across Applications",
        "topics": "Adapt prompting to text, research, image, video, coding and automation; learn how different tools interpret instructions."
      },
      {
        "title": "Prompt Discovery and Evaluation",
        "topics": "Find, evaluate, adapt and test prompts. Resources: Prompting Guide (promptingguide.ai), FlowGPT (flowgpt.com), AIPRM (aiprm.com), PromptBase (promptbase.com)."
      },
      {
        "title": "Reusable Prompt Systems",
        "topics": "Templates, variables, prompt libraries, standardisation and testing for consistent results."
      }
    ],
    "project": "Build a personal AI Prompt Toolkit containing at least 15 tested prompts across three or more use areas. Include each prompt’s purpose, instructions, context, desired output, initial version and improved version.",
    "projectTitle": "Personal AI Prompt Toolkit"
  },
  {
    "id": 3,
    "title": "AI for Everyday Productivity",
    "format": "self-paced",
    "level": "Beginner",
    "description": "Use general-purpose assistants and specialised AI applications to simplify routine work and everyday tasks.",
    "modules": [
      {
        "title": "Your AI Personal Assistant",
        "topics": "Workspaces, custom instructions, context, projects, conversation management and maintaining reusable information.",
        "tools": "ChatGPT, Gemini, Claude"
      },
      {
        "title": "Communication and Office Work",
        "topics": "Emails, reports, proposals, agendas, meeting notes, proofreading, tone adjustment and converting notes into documents."
      },
      {
        "title": "Planning and Organisation",
        "topics": "Schedules, task breakdowns, project plans, time management, brainstorming, goal planning and organising work."
      },
      {
        "title": "Everyday Problem-Solving",
        "topics": "Interview preparation, learning support, travel planning, product/service comparisons, budget organisation and decision support."
      },
      {
        "title": "Specialised Productivity Tools",
        "topics": "Explore AI scheduling, meeting transcription, presentation generation, data analysis, translation and knowledge/workspace tools.",
        "tools": "Motion; Otter; Fireflies; Fathom; Gamma; Julius; DeepL; Notion AI"
      },
      {
        "title": "Measuring Productivity",
        "topics": "Establish a manual baseline, compare AI-assisted workflow, evaluate time saved, quality, accuracy and review requirements."
      }
    ],
    "project": "Create a personal productivity system that improves five recurring tasks. Document the manual workflow, AI-assisted workflow, tools and prompts used, and a comparison of time and quality.",
    "projectTitle": "Personal productivity system"
  },
  {
    "id": 4,
    "title": "AI Research & Document Intelligence",
    "format": "self-paced",
    "level": "Beginner to Intermediate",
    "description": "Use AI to research questions, analyse source material, process documents, work with spreadsheets and extract insights from collections of information.",
    "modules": [
      {
        "title": "AI-Powered Research",
        "topics": "Research questions; AI search versus conventional search; source credibility; citations; cross-checking and fabricated sources.",
        "tools": "Perplexity, ChatGPT, Gemini"
      },
      {
        "title": "Academic and Scientific Research",
        "topics": "Finding papers, reading abstracts, literature reviews, evaluating evidence and identifying limitations.",
        "tools": "Consensus, Elicit, Semantic Scholar"
      },
      {
        "title": "Documents and Files",
        "topics": "PDFs, Word files, question-answering, extraction, summaries, document comparisons and collections; privacy and source-grounding.",
        "tools": "NotebookLM, ChatGPT, Claude, Gemini"
      },
      {
        "title": "AI Data Analysis",
        "topics": "Spreadsheet exploration, data cleaning, extraction, patterns, calculations, charts and verification.",
        "tools": "Excel Copilot, ChatGPT, Gemini, Julius"
      },
      {
        "title": "Knowledge Management and Extraction",
        "topics": "Structured versus unstructured data; extracting information from policies, contracts and other documents; introduction to retrieval-augmented generation (RAG)."
      }
    ],
    "project": "Produce a research and intelligence report with a research question, credible sources, document analysis, a structured dataset, charts, findings, recommendations and a verification log.",
    "projectTitle": "Research and intelligence report"
  },
  {
    "id": 5,
    "title": "Mastering AI Tools & Ecosystems",
    "format": "outline",
    "level": "Beginner to Intermediate",
    "description": "Discover and compare AI tools, platforms and models, experiment with specialised applications and assemble a useful personal AI toolkit.",
    "modules": [
      {
        "title": "The AI Tool Landscape",
        "topics": "General assistants and specialised applications; model versus platform; open and proprietary tools; providers; pricing; selection criteria.",
        "tools": "ChatGPT, Claude, Gemini, Copilot, DeepSeek"
      },
      {
        "title": "AI Tool Discovery",
        "topics": "Search for tools by problem; compare capabilities, pricing, free tiers, limitations, privacy, permissions, regional access and experimental status. Directories include Google Labs (labs.google), There’s An AI For That (theresanaiforthat.com), Futurepedia (futurepedia.io) and Hugging Face (huggingface.co)."
      },
      {
        "title": "Customising AI",
        "topics": "Custom instructions, custom assistants, knowledge files and reusable assistants/workspaces.",
        "tools": "Custom GPTs, Gemini Gems, Claude Projects"
      },
      {
        "title": "Connectors, Extensions and Integrations",
        "topics": "Connect AI to approved sources such as Drive, Microsoft apps, Gmail and calendars; understand permissions and access scopes."
      },
      {
        "title": "AI Models and OpenRouter",
        "topics": "Application versus model; model families and providers; fast, reasoning, coding, vision and multimodal models; context, cost and performance; OpenRouter as a unified model-access and routing layer; selection, API keys, fallback and usage.",
        "tools": "OpenRouter"
      },
      {
        "title": "Build Your Personal AI Toolkit",
        "topics": "Choose tools by task, avoid redundant subscriptions, combine tools into workflows and maintain a curated directory."
      }
    ],
    "project": "Create a personal AI ecosystem with five selected tools, a customised assistant, one connector/integration, three tested prompts, a three-model comparison and a tool-selection guide. Run the same prompt across three models and compare speed, quality and cost; recommend models for five tasks."
  },
  {
    "id": 6,
    "title": "AI Automation & Workflow Design",
    "format": "outline",
    "level": "Intermediate",
    "description": "Identify repetitive tasks, design workflows, connect applications and use AI inside automated processes.",
    "modules": [
      {
        "title": "Automation Fundamentals",
        "topics": "Manual versus automated processes; triggers, actions, conditions and filters; mapping workflows; identifying tasks worth automating."
      },
      {
        "title": "Automation Platforms",
        "topics": "No-code and low-code automation, nodes/modules, workflow building and platform selection.",
        "tools": "Make, n8n, Zapier, Gumloop"
      },
      {
        "title": "APIs, Webhooks and Integrations",
        "topics": "Requests and responses, authentication, API keys, webhooks, data transformation and structured outputs."
      },
      {
        "title": "AI Inside Workflows",
        "topics": "Classification, extraction, generation, summaries, structured data, model selection and AI workflow patterns.",
        "tools": "Make, n8n, Zapier, OpenRouter, Google AI Studio"
      },
      {
        "title": "Model Selection and OpenRouter",
        "topics": "Model APIs and routing where supported; model comparison; costs; fallbacks; matching capability to workflow requirements.",
        "tools": "OpenRouter"
      },
      {
        "title": "Reliability and Troubleshooting",
        "topics": "Error handling, retries, duplicate prevention, monitoring, logs, human approval, testing and diagnosing failures."
      }
    ],
    "project": "Build and demonstrate a working automation such as email classification, form processing, document summarisation, customer-information organisation or social-content drafting. Deliver a workflow diagram, demo, documentation, tests and estimated time savings."
  },
  {
    "id": 7,
    "title": "AI Agents & Custom Assistants",
    "format": "outline",
    "level": "Intermediate to Advanced",
    "description": "Build assistants and agents that retrieve information, use tools, execute multi-step tasks and operate within defined boundaries.",
    "modules": [
      {
        "title": "Understanding Agents",
        "topics": "Chatbots versus assistants versus agents; architecture, goals, planning, multi-step execution, autonomy levels and limitations."
      },
      {
        "title": "Custom Assistants",
        "topics": "Define roles, instructions, boundaries, knowledge sources, context and assistant behaviour.",
        "tools": "Custom GPTs, Gems, Claude Projects"
      },
      {
        "title": "Tools and Agent Capabilities",
        "topics": "Tool calling, external apps, retrieval, read/write data, APIs, state and memory, multi-step tool use."
      },
      {
        "title": "Agent Platforms and Frameworks",
        "topics": "No-code builders, AI agents in workflow platforms, orchestration and multi-agent concepts.",
        "tools": "n8n AI agents, Make, LangGraph"
      },
      {
        "title": "Model Selection and OpenRouter",
        "topics": "Select underlying models; compare API models; fallback strategies, cost, latency and task suitability.",
        "tools": "OpenRouter"
      },
      {
        "title": "Control, Reliability and Oversight",
        "topics": "Human-in-the-loop approvals, permissions, failures, monitoring, logging, safety tests and autonomy limits."
      }
    ],
    "project": "Build a functional multi-step agent such as a research assistant, job-application organiser, study assistant, business research agent or personal task assistant. Include instructions, tools, workflow, test cases and safety controls."
  },
  {
    "id": 8,
    "title": "AI Chatbots & Customer Service",
    "format": "outline",
    "level": "Intermediate",
    "description": "Build chatbots for websites, WhatsApp and customer service that answer questions, provide product information, handle enquiries, capture leads and trigger workflows.",
    "modules": [
      {
        "title": "Chatbot Fundamentals",
        "topics": "Rule-based versus AI chatbots; customer-facing and internal bots; use cases; conversation design and customer journeys."
      },
      {
        "title": "Designing the Chatbot Brain",
        "topics": "Roles, system instructions, knowledge bases, FAQs, business documents, handling unknown questions and context."
      },
      {
        "title": "Chatbot Platforms",
        "topics": "Website chatbot builders; WhatsApp Business Platform and supported providers; workflow-based and API-based approaches; compare capabilities and pricing.",
        "tools": "Botpress, Voiceflow, n8n, Make"
      },
      {
        "title": "Business Integrations",
        "topics": "Websites, messaging, workflows, leads, product catalogues, bookings, CRM and model connections."
      },
      {
        "title": "Customer Service and Sales",
        "topics": "FAQs, product recommendations, complaints, lead qualification, follow-ups and escalation to a human."
      },
      {
        "title": "Deployment and Maintenance",
        "topics": "Testing, privacy, permissions, monitoring, analytics, knowledge updates and operating costs."
      }
    ],
    "project": "Deploy a functional business chatbot with a knowledge base, FAQs, enquiry processing, lead capture, at least one automated action, human escalation and a test report."
  },
  {
    "id": 9,
    "title": "AI Content & Creative Production",
    "format": "outline",
    "level": "Beginner to Intermediate",
    "description": "Use specialised AI tools to create images, videos, advertisements, presentations and marketing content, combining applications into coherent creative workflows.",
    "modules": [
      {
        "title": "AI Creative Workflows",
        "topics": "Creative briefs, audiences, brand identity, campaign planning, creative direction and combining specialised tools."
      },
      {
        "title": "AI Image Generation and Design",
        "topics": "Prompting, composition, lighting, styles, reference images, product photography, editing and consistency.",
        "tools": "Midjourney, Adobe Firefly, Ideogram, Canva"
      },
      {
        "title": "AI Video and Audio",
        "topics": "Video generation, scenes, storyboards, camera movement, voice, voiceovers, editing and sound.",
        "tools": "Runway, Google Veo, Google Flow, Kling, ElevenLabs"
      },
      {
        "title": "Presentations and Marketing Materials",
        "topics": "Slides, graphics, advertisements, posters, branding and visual communication.",
        "tools": "Gamma, Canva"
      },
      {
        "title": "Google Labs and Experimental AI",
        "topics": "Explore Pomelli for brand-aware marketing and campaign assets; Flow for AI filmmaking; Stitch for interface/UI design; discover and test experimental products. Tools may change, be experimental or have access restrictions.",
        "tools": "Pomelli, Google Flow, Google Stitch, Google Labs"
      },
      {
        "title": "Content and Marketing Workflows",
        "topics": "Content calendars, repurposing, brand voice, multi-platform publishing, campaigns, copyright/commercial use and quality review."
      }
    ],
    "project": "Create a complete AI creative campaign: campaign brief, concept, generated images, promotional video, social posts, presentation, content calendar and explanation of the production workflow."
  },
  {
    "id": 10,
    "title": "Advanced AI Security, Privacy & Implementation",
    "format": "outline",
    "level": "Advanced",
    "description": "Learn to assess and secure AI applications, connected systems, agents and automated workflows, and plan responsible implementation and governance.",
    "modules": [
      {
        "title": "AI Security Fundamentals",
        "topics": "Prompt injection, jailbreaks, malicious inputs, data leakage, model misuse and hallucination-related risk."
      },
      {
        "title": "Data Privacy and Access",
        "topics": "Data classification, sensitive information, privacy obligations, least privilege, connector permissions, knowledge-base security, retention, anonymisation and redaction."
      },
      {
        "title": "Securing Agents and Integrations",
        "topics": "Tool risks, permissions, API key protection, credential management, secure integrations, action restrictions, approvals and sandboxing."
      },
      {
        "title": "Governance and Implementation",
        "topics": "AI policies, acceptable use, risk assessment, human oversight, model evaluation, monitoring, audit logs and incident response."
      },
      {
        "title": "Security Testing and Red Teaming",
        "topics": "Test prompt injection, information leakage, permission boundaries, agent actions and unreliable outputs; remediate and retest."
      },
      {
        "title": "Secure Deployment",
        "topics": "Plan architecture, data flows, provider/model selection, access management, monitoring, documentation and maintenance."
      }
    ],
    "project": "Develop a secure AI implementation plan for a chatbot, agent, document-intelligence solution or workflow. Include architecture, data-flow diagram, threat assessment, permissions, safeguards, approval gates, tests, monitoring and deployment checklist."
  }
];
