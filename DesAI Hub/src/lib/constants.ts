import {
    CanvaIcon,
    ClaudeIcon,
    DataStoreIcon,
    GeminiIcon,
    GrokIcon,
    GoogleDeveloperIcon,
    GoogleStudioIcon,
    MongoDbIcon,
    OpenAIIcon,
    OracleIcon,
    PerplexityIcon,
    PomelliIcon,
    RocketAiIcon,
    DeepSeekIcon,
    QwenIcon,
    KimiIcon,
    HeyGenIcon,
    LovableIcon,
    SarvamIcon,
    VercelIcon,
    SentryIcon,
    MidjourneyIcon,
    PostmanIcon,
    PostgresIcon,
    NotionIcon,
    ZapierIcon,
} from "@/components/icons";
import { 
    Github, 
    Layers, 
    Image, 
    Video, 
    Box, 
    Paintbrush, 
    Wand2, 
    Sparkles, 
    Cpu, 
    BarChart3, 
    PieChart, 
    TrendingUp, 
    Bot, 
    User, 
    Users, 
    BrainCircuit, 
    Film, 
    Globe,
    Bug,
    Database,
    Zap,
    Calendar,
    Notebook,
    Search,
    Code2,
    MonitorPlay,
    ShieldCheck,
    Webhook,
    Terminal,
    MessageSquare,
    TestTube2,
    Activity,
    CloudCog,
    Palette,
    ShieldAlert
} from "lucide-react";

export const PLATFORM_CATEGORIES = [
    'All',
    'Chatbot',
    'Developer Tool',
    'Debugging Tool',
    'Image Generation',
    'Video Generation',
    'Search Engine',
    'Database',
    'Branding',
    'Life Task'
] as const;

export type PlatformCategory = typeof PLATFORM_CATEGORIES[number];

export interface Platform {
    id: string;
    name: string;
    href: string;
    icon: any;
    description: string;
    category: PlatformCategory;
    basePrice: number; // Monthly price before discount
    color?: string; // Hex color for dynamic theming
}

export const PLATFORMS: Platform[] = [
    // --- CHATBOTS ---
    {
        id: "gemini",
        name: "Gemini 2.5 Flash",
        href: "https://gemini.google.com/",
        icon: GeminiIcon,
        description: "Google's ultra-fast reasoning model for brainstorming and problem-solving.",
        category: "Chatbot",
        basePrice: 20,
        color: "#8b5cf6" // Violet
    },
    {
        id: "chatgpt",
        name: "ChatGPT (OpenAI)",
        href: "https://chat.openai.com/",
        icon: OpenAIIcon,
        description: "OpenAI's conversational AI, great for logic and detailed analysis.",
        category: "Chatbot",
        basePrice: 20,
        color: "#10a37f" // OpenAI Green
    },
    {
        id: "claude",
        name: "Claude (Anthropic)",
        href: "https://claude.ai/",
        icon: ClaudeIcon,
        description: "Helpful and technically precise reasoning from Anthropic.",
        category: "Chatbot",
        basePrice: 20,
        color: "#d97757" // Anthropic Rust
    },
    {
        id: "grok",
        name: "xAI (Grok-4)",
        href: "https://x.ai/",
        icon: GrokIcon,
        description: "xAI's unconventional reasoning model that challenges assumptions.",
        category: "Chatbot",
        basePrice: 20,
        color: "#52525b" // Zinc
    },
    {
        id: "perplexity",
        name: "Perplexity AI",
        href: "https://www.perplexity.ai/",
        icon: PerplexityIcon,
        description: "AI-powered conversational search engine that provides direct answers with citations.",
        category: "Chatbot",
        basePrice: 20,
        color: "#0d9488"
    },
    {
        id: "qwen",
        name: "Qwen 2.5 (Alibaba)",
        href: "https://chat.qwenlm.ai/",
        icon: QwenIcon,
        description: "Alibaba's powerful reasoning engine with exceptional multilingual capabilities.",
        category: "Chatbot",
        basePrice: 15,
        color: "#FF6A00"
    },
    {
        id: "kimi",
        name: "Kimi AI",
        href: "https://kimi.moonshot.cn/",
        icon: KimiIcon,
        description: "Moonshot AI's large-context model for processing massive documents.",
        category: "Chatbot",
        basePrice: 15,
        color: "#1C1C1E"
    },
    {
        id: "deepseek",
        name: "DeepSeek-V3",
        href: "https://www.deepseek.com/",
        icon: DeepSeekIcon,
        description: "High-performance open-source model optimized for technical reasoning.",
        category: "Chatbot",
        basePrice: 15,
        color: "#007BFF"
    },
    {
        id: "indus-ai",
        name: "Indus AI (Sarvam)",
        href: "https://www.sarvam.ai/",
        icon: SarvamIcon,
        description: "Localized high-context reasoning for complex regional diverse landscapes.",
        category: "Chatbot",
        basePrice: 15,
        color: "#F59E0B"
    },

    // --- DEVELOPER TOOLS ---
    {
        id: "google-studio",
        name: "Google AI Studio",
        href: "https://aistudio.google.com/",
        icon: GoogleStudioIcon,
        description: "The premier prototyping environment for developers using Gemini models.",
        category: "Developer Tool",
        basePrice: 0,
        color: "#4285f4"
    },
    {
        id: "emergent-ai",
        name: "Emergent Web Builder",
        href: "/builder",
        icon: Wand2,
        description: "Proprietary emergent agent that scaffolds entire websites from a single idea.",
        category: "Developer Tool",
        basePrice: 50,
        color: "#d946ef"
    },
    {
        id: "lovable",
        name: "Lovable AI Engineer",
        href: "https://lovable.dev/",
        icon: LovableIcon,
        description: "End-to-end full-stack application architect for rapid development.",
        category: "Developer Tool",
        basePrice: 30,
        color: "#F43F5E"
    },
    {
        id: "github-copilot",
        name: "GitHub Copilot",
        href: "https://github.com/features/copilot",
        icon: Github,
        description: "The world's most widely used AI pair programmer.",
        category: "Developer Tool",
        basePrice: 10,
        color: "#334155"
    },
    {
        id: "vercel",
        name: "Vercel Ship",
        href: "https://vercel.com/",
        icon: VercelIcon,
        description: "Deployment and orchestration platform for high-performance web apps.",
        category: "Developer Tool",
        basePrice: 20,
        color: "#000000"
    },

    // --- DEBUGGING TOOLS ---
    {
        id: "junit-debug",
        name: "JUnit Debugger",
        href: "https://junit.org/",
        icon: TestTube2,
        description: "Standard testing framework for unit testing and logic debugging in Java.",
        category: "Debugging Tool",
        basePrice: 0,
        color: "#dc2626"
    },
    {
        id: "claude-code",
        name: "Claude Code Security",
        href: "https://claude.ai/",
        icon: ShieldAlert,
        description: "Advanced debugging and security surface auditing via Anthropic's Claude logic.",
        category: "Debugging Tool",
        basePrice: 35,
        color: "#ea580c"
    },
    {
        id: "sentry",
        name: "Sentry AI Debugger",
        href: "https://sentry.io/",
        icon: SentryIcon,
        description: "Real-time error tracking and AI-powered performance monitoring.",
        category: "Debugging Tool",
        basePrice: 25,
        color: "#582A91"
    },
    {
        id: "postman",
        name: "Postman API Hub",
        href: "https://www.postman.com/",
        icon: PostmanIcon,
        description: "Comprehensive platform for building, testing, and debugging APIs.",
        category: "Debugging Tool",
        basePrice: 15,
        color: "#FF6C37"
    },
    {
        id: "logrocket",
        name: "LogRocket",
        href: "https://logrocket.com/",
        icon: Terminal,
        description: "Frontend monitoring and session replay for visual debugging.",
        category: "Debugging Tool",
        basePrice: 30,
        color: "#7742d1"
    },

    // --- IMAGE GENERATION ---
    {
        id: "canva",
        name: "Canva Logo Engine",
        href: "https://www.canva.com/",
        icon: CanvaIcon,
        description: "Specialized model for generating vector-style brand logos and assets.",
        category: "Image Generation",
        basePrice: 15,
        color: "#00c4cc"
    },
    {
        id: "midjourney",
        name: "Midjourney",
        href: "https://www.midjourney.com/",
        icon: MidjourneyIcon,
        description: "Artistic high-fidelity image generation for creative visuals.",
        category: "Image Generation",
        basePrice: 30,
        color: "#FFFFFF"
    },
    {
        id: "dalle-3",
        name: "DALL-E 3 (OpenAI)",
        href: "https://openai.com/dall-e-3",
        icon: Sparkles,
        description: "Hyper-realistic image generation with deep prompt understanding.",
        category: "Image Generation",
        basePrice: 20,
        color: "#10a37f"
    },

    // --- VIDEO GENERATION ---
    {
        id: "veo",
        name: "Veo 3.1 Studio",
        href: "/veo",
        icon: Video,
        description: "Google's cinematic high-fidelity video generation for products.",
        category: "Video Generation",
        basePrice: 30,
        color: "#ea4335"
    },
    {
        id: "sora",
        name: "OpenAI Sora",
        href: "https://openai.com/sora",
        icon: Film,
        description: "Advanced text-to-video model for realistic scene simulation.",
        category: "Video Generation",
        basePrice: 50,
        color: "#2563eb"
    },
    {
        id: "heygen",
        name: "HeyGen Avatar",
        href: "https://www.heygen.com/",
        icon: HeyGenIcon,
        description: "AI-driven video creation with lifelike human avatars.",
        category: "Video Generation",
        basePrice: 40,
        color: "#7E22CE"
    },

    // --- DATABASES ---
    {
        id: "mongodb-atlas",
        name: "MongoDB Atlas",
        href: "https://www.mongodb.com/cloud/atlas",
        icon: MongoDbIcon,
        description: "The leading multi-cloud developer data platform for modern applications.",
        category: "Database",
        basePrice: 20,
        color: "#00ed64"
    },
    {
        id: "oracle-db",
        name: "Oracle Database",
        href: "https://www.oracle.com/database/",
        icon: OracleIcon,
        description: "The gold standard for enterprise data management and complex cloud logic.",
        category: "Database",
        basePrice: 40,
        color: "#f80000"
    },
    {
        id: "firebase-db",
        name: "Neural Document Store",
        href: "https://firebase.google.com/",
        icon: DataStoreIcon,
        description: "Scalable, real-time NoSQL cloud database for modern apps.",
        category: "Database",
        basePrice: 0,
        color: "#ffca28"
    },
    {
        id: "postgres",
        name: "PostgreSQL",
        href: "https://www.postgresql.org/",
        icon: PostgresIcon,
        description: "Powerful, open-source object-relational database system.",
        category: "Database",
        basePrice: 0,
        color: "#336791"
    },

    // --- BRANDING ---
    {
        id: "stitch-design",
        name: "Stitch by Google",
        href: "https://design.google/",
        icon: Palette,
        description: "Google's advanced framework for high-fidelity application designing.",
        category: "Branding",
        basePrice: 25,
        color: "#4285f4"
    },
    {
        id: "pomelli",
        name: "Pomelli Branding",
        href: "https://pomelli.com/",
        icon: PomelliIcon,
        description: "Generates comprehensive brand catalogs and color palettes.",
        category: "Branding",
        basePrice: 15,
        color: "#fbbf24"
    },
    {
        id: "looka",
        name: "Looka AI",
        href: "https://looka.com/",
        icon: Paintbrush,
        description: "AI platform for designing professional logos and brand kits.",
        category: "Branding",
        basePrice: 20,
        color: "#14b8a6"
    },

    // --- LIFE TASKS ---
    {
        id: "zapier",
        name: "Zapier Automate",
        href: "https://zapier.com/",
        icon: ZapierIcon,
        description: "Connect your apps and automate repetitive life and work tasks.",
        category: "Life Task",
        basePrice: 20,
        color: "#FF4F00"
    },
    {
        id: "notion",
        name: "Notion Workspace",
        href: "https://www.notion.so/",
        icon: NotionIcon,
        description: "The all-in-one workspace for notes, tasks, and wikis.",
        category: "Life Task",
        basePrice: 10,
        color: "#000000"
    },
    {
        id: "calendly",
        name: "Calendly Scheduling",
        href: "https://calendly.com/",
        icon: Calendar,
        description: "Simplify scheduling and manage your time more effectively.",
        category: "Life Task",
        basePrice: 15,
        color: "#006bff"
    }
];

export const LOOP_BASE_COST = 2;
export const PACKAGE_DISCOUNT = 0.5; // 50%
export const CUSTOM_DISCOUNT = 0.4; // 40%
