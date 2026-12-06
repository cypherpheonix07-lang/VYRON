import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ChevronRight,
  ChevronDown,
  FileBarChart2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  UserCog,
  Cable,
  Users,
  Activity,
  Download,
  Sparkles,
  Command,
  Workflow,
  Keyboard,
  X,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Lock,
  Loader2,
  Github,
  Database,
  Play,
  Puzzle,
  Bot,
  Target,
  Compass,
  GitPullRequest,
  FlaskConical,
  Layers,
  Brain,
  Server,
  Terminal,
  BarChart3,
  CheckSquare,
  Cpu,
  FileCode,
  Network,
  Globe,
  BookOpen,
  SlidersHorizontal,
  Palette,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ReactNode, useRef } from "react";
import { toast } from "sonner";

import { BrahmaLogo } from "@/components/brahma/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth, useTheme } from "@/lib/auth";
import { useAppMode } from "@/state/mode/useAppMode";
import { DemoModeToggle } from "@/components/ui/DemoModeToggle";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { CopilotDrawer } from "@/components/copilot/CopilotDrawer";
import { CopilotFloatingButton } from "@/components/copilot/CopilotFloatingButton";
import { WorkspaceExitButton } from "@/components/workspace/WorkspaceExitButton";
import { authService } from "@/services/authService";
import { notifications as mockNotifications, projects as mockProjects } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useProjects } from "@/hooks/useProjects";
import { useActiveProject } from "@/hooks/useActiveProject";
import { copilotRealtimeListener } from "@/services/copilot/copilotRealtimeListener";

const labelMap: Record<string, string> = {
  app: "Dashboard",
  projects: "Projects",
  new: "New Project",
  settings: "Settings",
  admin: "Admin",
  reports: "Reports",
  requirements: "Requirements",
  blueprint: "Blueprint",
  "code-health": "Code Health",
  security: "Security",
  "risk-business": "Risk & Business",
  integrations: "Integrations",
  team: "Team Space",
  activity: "Activity Feed",
  exports: "Export Center",
  studio: "AI Studio",
  preview: "AI Showcase",
  github: "GitHub Mirror",
  notifications: "Notifications",
  discover: "AI Discovery",
  analysis: "Live Analysis",
  datasets: "Kaggle Ingestion",
  connectors: "MCP Connectors",
  chat: "ATHER Studio",
  aether: "ATHER Cognitive Center",
  missions: "Mission Center",
  drift: "Architecture Drift",
  impact: "Change Impact",
  simulation: "Simulation Lab",
  workpulse: "WorkPulse",
  deployments: "Deployment Platforms",
  systems: "18 Core Systems",
};

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

export interface NavDomain {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
  adminOnly?: boolean;
}

// 18 Core Engineering Systems & 12 Navigation Domains
export const NAV_DOMAINS: NavDomain[] = [
  {
    id: "systems",
    label: "18 BRAHMA SYSTEMS",
    icon: Layers,
    items: [
      { to: "/app/systems", label: "18-System Control Plane", icon: Network, exact: true },
      { to: "/app/reality-map", label: "Project Reality Map", icon: Sparkles, exact: false },
      { to: "/app/aether", label: "ATHER Cognitive Center", icon: Cpu, exact: false },
      { to: "/app/forensics", label: "Lizard AST Forensics", icon: FileCode, exact: false },
      { to: "/app/security-center", label: "Bandit AST Security", icon: ShieldAlert, exact: false },
      { to: "/app/connectors", label: "MCP Connectors Hub", icon: Cable, exact: false },
      { to: "/app/system-flow", label: "Celery Flow & Sentinel", icon: Workflow, exact: false },
    ],
  },
  {
    id: "home",
    label: "HOME",
    icon: LayoutDashboard,
    items: [
      { to: "/app", label: "Command Center", icon: LayoutDashboard, exact: true },
      { to: "/app/activity", label: "Activity Stream", icon: Activity, exact: true },
      { to: "/app/notifications", label: "System Alerts", icon: Bell, exact: true },
      { to: "/app/workpulse", label: "Workspace Pulse", icon: Activity, exact: true },
      { to: "/app/workpulse/personal-tasks", label: "My Tasks & Notes", icon: CheckSquare, exact: false },
    ],
  },
  {
    id: "discover",
    label: "DISCOVER",
    icon: Compass,
    items: [
      { to: "/app/reality-map", label: "Project Reality Map", icon: Sparkles, exact: false },
      { to: "/discover", label: "Global Discovery Search", icon: Search, exact: false },
      { to: "/app/github", label: "Repository Discovery", icon: Github, exact: false },
    ],
  },
  {
    id: "intelligence",
    label: "INTELLIGENCE",
    icon: Brain,
    items: [
      { to: "/app/intelligence", label: "Intelligence & Knowledge Graph", icon: Brain, exact: false },
      { to: "/app/drift", label: "Architecture Drift", icon: Compass, exact: false },
      { to: "/app/impact", label: "Causal Change Impact", icon: GitPullRequest, exact: false },
      { to: "/app/missions", label: "Decisions & Missions", icon: Target, exact: false },
    ],
  },
  {
    id: "engineering",
    label: "ENGINEERING",
    icon: FolderKanban,
    items: [
      { to: "/app/projects", label: "Project Workspaces", icon: FolderKanban, exact: true },
      { to: "/app/projects/new", label: "New Project Blueprint", icon: PlusCircle, exact: true },
      { to: "/app/studio/templates", label: "Project Templates", icon: Layers, exact: false },
      { to: "/app/testing", label: "Testing Platform", icon: CheckSquare, exact: false },
      { to: "/app/tech-radar", label: "Tech Radar", icon: Target, exact: false },
    ],
  },
  {
    id: "analysis",
    label: "ANALYSIS",
    icon: Activity,
    items: [
      { to: "/app/analysis", label: "12-Stage Forensics", icon: Activity, exact: false },
      { to: "/app/reports", label: "Reports & Findings", icon: FileBarChart2, exact: true },
      { to: "/app/security-center", label: "Security & Posture Review", icon: ShieldCheck, exact: false },
      { to: "/app/forensics", label: "Deep Code Forensics", icon: FileCode, exact: false },
      { to: "/app/preview", label: "Engineering Theater", icon: Eye, exact: true },
    ],
  },
  {
    id: "release",
    label: "RELEASE",
    icon: ShieldCheck,
    items: [
      { to: "/app/release", label: "Release Gates & Twin", icon: ShieldCheck, exact: false },
      { to: "/app/exports", label: "Artifact & Export Center", icon: Download, exact: true },
      { to: "/app/cicd", label: "Automated CI/CD", icon: Workflow, exact: false },
    ],
  },
  {
    id: "simulation",
    label: "SIMULATION",
    icon: FlaskConical,
    items: [
      { to: "/app/simulation", label: "Simulation Twin Lab", icon: FlaskConical, exact: false },
      { to: "/app/eval", label: "Digital Twin & Benchmarks", icon: Activity, exact: false },
    ],
  },
  {
    id: "ai",
    label: "AI",
    icon: Bot,
    items: [
      { to: "/app/aether", label: "ATHER Cognitive Center", icon: Cpu, exact: false },
      { to: "/app/chat", label: "ATHER Copilot Studio", icon: Bot, exact: false },
      { to: "/app/studio", label: "Autonomous AI Studio", icon: Sparkles, exact: false },
      { to: "/app/admin/models", label: "AI Model Governance", icon: Brain, exact: false },
    ],
  },
  {
    id: "integrations",
    label: "INTEGRATIONS",
    icon: Cable,
    items: [
      { to: "/app/integrations", label: "Ecosystem Control Plane", icon: Cable, exact: true },
      { to: "/app/github", label: "GitHub Mirror & App", icon: Github, exact: false },
      { to: "/app/connectors", label: "MCP Connectors Hub", icon: Cable, exact: false },
      { to: "/connectors/github", label: "S27 GitHub Hub", icon: Github, exact: false },
      { to: "/connectors/integrations", label: "S28 Integrations Marketplace", icon: Network, exact: false },
      { to: "/connectors/datasets", label: "S29 Dataset Manager", icon: Database, exact: false },
      { to: "/app/plugins", label: "Plugin Center", icon: Puzzle, exact: false },
      { to: "/app/api-gateway", label: "Enterprise API Gateway", icon: Server, exact: false },
      { to: "/app/datasets", label: "Kaggle & Data Sources", icon: Database, exact: false },
    ],
  },
  {
    id: "governance",
    label: "GOVERNANCE",
    icon: ShieldAlert,
    items: [
      { to: "/app/policies", label: "Policy-As-Code Governance", icon: Lock, exact: false },
      { to: "/app/team", label: "Team & Policy Access", icon: Users, exact: true },
      { to: "/app/admin/audit", label: "Audit & Evidence Ledger", icon: ShieldAlert, exact: false },
      { to: "/app/settings", label: "Platform Health & Settings", icon: Settings, exact: true },
      { to: "/app/admin/usage", label: "SLO & Telemetry", icon: BarChart3, exact: false },
      { to: "/app/admin", label: "Admin Console", icon: ShieldCheck, exact: true },
    ],
  },
  {
    id: "system-flow",
    label: "SYSTEM FLOW",
    icon: Workflow,
    items: [
      { to: "/app/system-flow", label: "Live System Flow & Sentinel", icon: Workflow, exact: true },
      { to: "/app/monitoring", label: "Sentinel Health & Monitoring", icon: Activity, exact: false },
      { to: "/app/workpulse", label: "WorkPulse Telemetry", icon: Activity, exact: true },
    ],
  },
  {
    id: "deployments",
    label: "DEPLOYMENT PLATFORMS",
    icon: Server,
    items: [
      { to: "/app/deployments", label: "Deployment Platforms", icon: Server, exact: true },
      { to: "/app/infra", label: "Cloud Infrastructure Fabric", icon: Server, exact: false },
    ],
  },
  {
    id: "projects-workspaces",
    label: "13 — PROJECTS & WORKSPACES",
    icon: FolderKanban,
    items: [
      { to: "/app/projects/project-registry", label: "Project Registry", icon: FolderKanban, exact: true },
      { to: "/app/projects/create-configure", label: "Create & Configure", icon: PlusCircle, exact: true },
      { to: "/app/projects/workspace-sessions", label: "Workspace Sessions", icon: Activity, exact: true },
      { to: "/app/projects/repository-mapping", label: "Repository Mapping", icon: Github, exact: true },
      { to: "/app/projects/archive-recovery", label: "Archive & Recovery", icon: Download, exact: true },
    ],
  },
  {
    id: "requirements-traceability",
    label: "14 — REQUIREMENTS & TRACEABILITY",
    icon: CheckSquare,
    items: [
      { to: "/app/requirements/srs-intake", label: "SRS Intake", icon: FileBarChart2, exact: true },
      { to: "/app/requirements/requirement-registry", label: "Requirement Registry", icon: CheckSquare, exact: true },
      { to: "/app/requirements/acceptance-criteria", label: "Acceptance Criteria", icon: ShieldCheck, exact: true },
      { to: "/app/requirements/change-impact-links", label: "Change Impact Links", icon: GitPullRequest, exact: true },
      { to: "/app/requirements/traceability-matrix", label: "Traceability Matrix", icon: Network, exact: true },
    ],
  },
  {
    id: "architecture-studio",
    label: "15 — ARCHITECTURE STUDIO",
    icon: Network,
    items: [
      { to: "/app/architecture-studio/blueprint-designer", label: "Blueprint Designer", icon: Sparkles, exact: true },
      { to: "/app/architecture-studio/dependency-graph", label: "Dependency Graph", icon: Network, exact: true },
      { to: "/app/architecture-studio/version-history", label: "Version History", icon: Layers, exact: true },
      { to: "/app/architecture-studio/drift-monitor", label: "Drift Monitor", icon: Compass, exact: true },
      { to: "/app/architecture-studio/digital-twin-viewer", label: "Digital Twin Viewer", icon: Eye, exact: true },
    ],
  },
  {
    id: "code-quality",
    label: "16 — CODE QUALITY LAB",
    icon: FileCode,
    items: [
      { to: "/app/code-quality/repository-analysis", label: "Repository Analysis", icon: FileCode, exact: true },
      { to: "/app/code-quality/static-analysis", label: "Static Analysis", icon: CheckSquare, exact: true },
      { to: "/app/code-quality/health-scores", label: "Health Scores", icon: Activity, exact: true },
      { to: "/app/code-quality/technical-debt", label: "Technical Debt", icon: BarChart3, exact: true },
      { to: "/app/code-quality/refactoring-plans", label: "Refactoring Plans", icon: Workflow, exact: true },
    ],
  },
  {
    id: "testing-quality",
    label: "17 — TESTING & QUALITY",
    icon: CheckSquare,
    items: [
      { to: "/app/quality/test-suite-explorer", label: "Test Suite Explorer", icon: CheckSquare, exact: true },
      { to: "/app/quality/browser-e2e", label: "Browser E2E", icon: Globe, exact: true },
      { to: "/app/quality/api-contract-tests", label: "API & Contract Tests", icon: Server, exact: true },
      { to: "/app/quality/regression-matrix", label: "Regression Matrix", icon: Layers, exact: true },
      { to: "/app/quality/coverage-evidence", label: "Coverage & Evidence", icon: ShieldCheck, exact: true },
    ],
  },
  {
    id: "security-operations",
    label: "18 — SECURITY OPERATIONS",
    icon: ShieldAlert,
    items: [
      { to: "/app/security-operations/vulnerability-intelligence", label: "Vulnerability Intelligence", icon: ShieldAlert, exact: true },
      { to: "/app/security-operations/security-findings", label: "Security Findings", icon: AlertTriangle, exact: true },
      { to: "/app/security-operations/secret-exposure-audit", label: "Secret Exposure Audit", icon: Lock, exact: true },
      { to: "/app/security-operations/threat-modeling", label: "Threat Modeling", icon: Target, exact: true },
      { to: "/app/security-operations/remediation-tracker", label: "Remediation Tracker", icon: CheckCircle2, exact: true },
    ],
  },
  {
    id: "data-storage",
    label: "19 — DATA & STORAGE",
    icon: Database,
    items: [
      { to: "/app/data-storage/data-sources", label: "Data Sources", icon: Database, exact: true },
      { to: "/app/data-storage/schema-explorer", label: "Schema Explorer", icon: Layers, exact: true },
      { to: "/app/data-storage/storage-browser", label: "Storage Browser", icon: FolderKanban, exact: true },
      { to: "/app/data-storage/data-lineage", label: "Data Lineage", icon: Network, exact: true },
      { to: "/app/data-storage/backup-recovery", label: "Backup & Recovery", icon: Download, exact: true },
    ],
  },
  {
    id: "observability",
    label: "20 — OBSERVABILITY",
    icon: Activity,
    items: [
      { to: "/app/observability/live-telemetry", label: "Live Telemetry", icon: Activity, exact: true },
      { to: "/app/observability/logs-traces", label: "Logs & Traces", icon: Terminal, exact: true },
      { to: "/app/observability/error-correlation", label: "Error Correlation", icon: AlertTriangle, exact: true },
      { to: "/app/observability/performance-health", label: "Performance Health", icon: BarChart3, exact: true },
      { to: "/app/observability/alert-rules", label: "Alert Rules", icon: Bell, exact: true },
    ],
  },
  {
    id: "incident-command",
    label: "21 — INCIDENT COMMAND",
    icon: AlertTriangle,
    items: [
      { to: "/app/incident-command/incident-queue", label: "Incident Queue", icon: AlertTriangle, exact: true },
      { to: "/app/incident-command/root-cause-workbench", label: "Root-Cause Workbench", icon: Compass, exact: true },
      { to: "/app/incident-command/recovery-playbooks", label: "Recovery Playbooks", icon: BookOpen, exact: true },
      { to: "/app/incident-command/postmortems", label: "Postmortems", icon: FileBarChart2, exact: true },
      { to: "/app/incident-command/reliability-runbooks", label: "Reliability Runbooks", icon: Workflow, exact: true },
    ],
  },
  {
    id: "agent-command-hub",
    label: "22 — AGENT COMMAND HUB",
    icon: Bot,
    items: [
      { to: "/app/agents/agent-registry", label: "Agent Registry", icon: Bot, exact: true },
      { to: "/app/agents/orchestration-board", label: "Orchestration Board", icon: Cpu, exact: true },
      { to: "/app/agents/tool-permissions", label: "Tool Permissions", icon: Lock, exact: true },
      { to: "/app/agents/execution-history", label: "Execution History", icon: Activity, exact: true },
      { to: "/app/agents/agent-evaluation-lab", label: "Agent Evaluation Lab", icon: FlaskConical, exact: true },
    ],
  },
  {
    id: "model-ops",
    label: "23 — MODEL OPERATIONS",
    icon: Brain,
    items: [
      { to: "/app/model-ops/model-registry", label: "Model Registry", icon: Brain, exact: true },
      { to: "/app/model-ops/provider-routing", label: "Provider Routing", icon: Network, exact: true },
      { to: "/app/model-ops/prompt-versions", label: "Prompt Versions", icon: Layers, exact: true },
      { to: "/app/model-ops/token-cost-analytics", label: "Token & Cost Analytics", icon: BarChart3, exact: true },
      { to: "/app/model-ops/safety-evaluations", label: "Safety Evaluations", icon: ShieldCheck, exact: true },
    ],
  },
  {
    id: "workpulse-nav",
    label: "24 — WORKPULSE",
    icon: Activity,
    items: [
      { to: "/app/workpulse/activity-overview", label: "Activity Overview", icon: Activity, exact: true },
      { to: "/app/workpulse/tasks-milestones", label: "Tasks & Milestones", icon: Target, exact: true },
      { to: "/app/workpulse/engineering-timeline", label: "Engineering Timeline", icon: Workflow, exact: true },
      { to: "/app/workpulse/team-workload", label: "Team Workload", icon: Users, exact: true },
      { to: "/app/workpulse/productivity-insights", label: "Productivity Insights", icon: Sparkles, exact: true },
    ],
  },
  {
    id: "collaboration",
    label: "25 — COLLABORATION",
    icon: Users,
    items: [
      { to: "/app/collaboration/team-spaces", label: "Team Spaces", icon: Users, exact: true },
      { to: "/app/collaboration/code-design-reviews", label: "Code & Design Reviews", icon: Eye, exact: true },
      { to: "/app/collaboration/approvals", label: "Approvals", icon: CheckCircle2, exact: true },
      { to: "/app/collaboration/discussion-threads", label: "Discussion Threads", icon: Bot, exact: true },
      { to: "/app/collaboration/handoffs", label: "Handoffs", icon: Download, exact: true },
    ],
  },
  {
    id: "knowledge-docs",
    label: "26 — KNOWLEDGE & DOCS",
    icon: BookOpen,
    items: [
      { to: "/app/knowledge/knowledge-base", label: "Knowledge Base", icon: BookOpen, exact: true },
      { to: "/app/knowledge/architecture-decisions", label: "Architecture Decisions", icon: Layers, exact: true },
      { to: "/app/knowledge/api-documentation", label: "API Documentation", icon: FileCode, exact: true },
      { to: "/app/knowledge/operational-runbooks", label: "Operational Runbooks", icon: Workflow, exact: true },
      { to: "/app/knowledge/semantic-search", label: "Semantic Search", icon: Search, exact: true },
    ],
  },
  {
    id: "finops-capacity",
    label: "27 — FINOPS & CAPACITY",
    icon: BarChart3,
    items: [
      { to: "/app/finops/cloud-spend", label: "Cloud Spend", icon: BarChart3, exact: true },
      { to: "/app/finops/ai-token-usage", label: "AI Token Usage", icon: Brain, exact: true },
      { to: "/app/finops/resource-forecasts", label: "Resource Forecasts", icon: Compass, exact: true },
      { to: "/app/finops/budget-alerts", label: "Budget Alerts", icon: AlertTriangle, exact: true },
      { to: "/app/finops/optimization-plans", label: "Optimization Plans", icon: Sparkles, exact: true },
    ],
  },
  {
    id: "pipeline-operations",
    label: "28 — PIPELINE OPERATIONS",
    icon: GitPullRequest,
    items: [
      { to: "/app/pipelines/build-pipelines", label: "Build Pipelines", icon: Workflow, exact: true },
      { to: "/app/pipelines/automated-quality-gates", label: "Automated Quality Gates", icon: ShieldCheck, exact: true },
      { to: "/app/pipelines/release-readiness", label: "Release Readiness", icon: Target, exact: true },
      { to: "/app/pipelines/artifact-registry", label: "Artifact Registry", icon: Download, exact: true },
      { to: "/app/pipelines/rollback-history", label: "Rollback History", icon: Layers, exact: true },
    ],
  },
  {
    id: "platform-admin",
    label: "29 — PLATFORM ADMIN",
    icon: Settings,
    items: [
      { to: "/app/platform-admin/organization-settings", label: "Organization Settings", icon: Settings, exact: true },
      { to: "/app/platform-admin/feature-flags", label: "Feature Flags", icon: SlidersHorizontal, exact: true },
      { to: "/app/platform-admin/integration-credentials", label: "Integration Credentials", icon: Lock, exact: true },
      { to: "/app/platform-admin/audit-console", label: "Audit Console", icon: ShieldAlert, exact: true },
      { to: "/app/platform-admin/access-policies", label: "Access Policies", icon: ShieldCheck, exact: true },
    ],
  },
  {
    id: "developer-experience",
    label: "30 — DEVELOPER EXPERIENCE",
    icon: Terminal,
    items: [
      { to: "/app/developer-experience/local-environments", label: "Local Environments", icon: Terminal, exact: true },
      { to: "/app/developer-experience/cli-sdks", label: "CLI & SDKs", icon: FileCode, exact: true },
      { to: "/app/developer-experience/project-templates", label: "Project Templates", icon: Layers, exact: true },
      { to: "/app/developer-experience/developer-diagnostics", label: "Developer Diagnostics", icon: Activity, exact: true },
      { to: "/app/developer-experience/extension-catalog", label: "Extension Catalog", icon: Puzzle, exact: true },
    ],
  },
];

// Preserved grouped navigation alias for mobile bar & backward compatibility
const navGroups = [
  {
    label: "MAIN",
    items: [
      { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { to: "/app/analysis", label: "Live Analysis", icon: Activity, exact: false },
      { to: "/app/datasets", label: "Kaggle Datasets", icon: Database, exact: false },
      { to: "/app/connectors", label: "MCP Connectors", icon: Cable, exact: false },
      { to: "/app/plugins", label: "Plugin Center", icon: Puzzle, exact: false },
      { to: "/discover", label: "AI Discovery", icon: Sparkles, exact: false },
      { to: "/app/preview", label: "AI Showcase", icon: Eye, exact: true },
      { to: "/app/studio", label: "AI Studio", icon: Sparkles, exact: false },
      { to: "/app/projects", label: "Projects", icon: FolderKanban, exact: false },
      { to: "/app/projects/new", label: "New Project", icon: PlusCircle, exact: true },
      { to: "/app/reports", label: "Reports", icon: FileBarChart2, exact: true },
    ],
  },
  {
    label: "INTELLIGENCE CONTROL PLANE",
    items: [
      { to: "/app/chat", label: "Copilot Studio", icon: Bot, exact: false },
      { to: "/app/missions", label: "Mission Center", icon: Target, exact: false },
      { to: "/app/drift", label: "Architecture Drift", icon: Compass, exact: false },
      { to: "/app/impact", label: "Change Impact", icon: GitPullRequest, exact: false },
      { to: "/app/simulation", label: "Simulation Lab", icon: FlaskConical, exact: false },
    ],
  },
  {
    label: "WORKSPACE",
    items: [
      { to: "/app/github", label: "GitHub Mirror", icon: Github, exact: false },
      { to: "/app/integrations", label: "Integrations", icon: Cable, exact: true },
      { to: "/app/team", label: "Team Space", icon: Users, exact: true },
      { to: "/app/activity", label: "Activity Feed", icon: Activity, exact: true },
      { to: "/app/exports", label: "Export Center", icon: Download, exact: true },
      { to: "/app/deployments", label: "Deployment Platforms", icon: Server, exact: true },
    ],
  },
] as const;

function NavList({
  onNavigate,
  collapsed,
}: {
  onNavigate?: (() => void) | undefined;
  collapsed?: boolean | undefined;
}) {
  const { user } = useAuth();
  const { mode } = useAppMode();
  const isAdmin = user?.role === "Admin";
  const { draftCount } = useProjects();
  const {
    project: activeProjectData,
    projectId: activeProjectId,
    availableProjects,
  } = useActiveProject();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Contextual Mode Detection
  const isSimulationRoute = pathname === "/app/simulation";
  const focusedProject = activeProjectData;

  // 4 Contextual Navigation Modes: GLOBAL, PROJECT, SIMULATION, DEMO
  const contextualNavMode: "GLOBAL" | "PROJECT" | "SIMULATION" | "DEMO" =
    mode === "DEMO"
      ? "DEMO"
      : isSimulationRoute
        ? "SIMULATION"
        : focusedProject
          ? "PROJECT"
          : "GLOBAL";

  // Search filter across 30 domains & 90 subpages
  const [navSearch, setNavSearch] = useState("");

  // Collapsible Accordion Domains State with localStorage persistence
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem("vyron_nav_expanded_v5");
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    const initial: Record<string, boolean> = {};
    NAV_DOMAINS.forEach((d) => {
      initial[d.id] = true;
    });
    return initial;
  });

  // Auto-expand domain containing current route
  useEffect(() => {
    const activeDomain = NAV_DOMAINS.find((d) =>
      d.items.some((item) => (item.exact ? pathname === item.to : pathname.startsWith(item.to))),
    );
    if (activeDomain) {
      setExpandedDomains((prev) => {
        if (prev[activeDomain.id]) return prev;
        const next = { ...prev, [activeDomain.id]: true };
        try {
          localStorage.setItem("vyron_nav_expanded_v5", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [pathname]);

  const toggleDomain = (domainId: string) => {
    setExpandedDomains((prev) => {
      const next = { ...prev, [domainId]: !prev[domainId] };
      try {
        localStorage.setItem("vyron_nav_expanded_v5", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const filteredDomains = useMemo(() => {
    if (!navSearch.trim()) return NAV_DOMAINS;
    const q = navSearch.toLowerCase().trim();
    return NAV_DOMAINS.map((domain) => {
      const domainMatches = domain.label.toLowerCase().includes(q);
      const matchingItems = domain.items.filter(
        (item) => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q),
      );
      if (domainMatches) return domain;
      if (matchingItems.length > 0) {
        return { ...domain, items: matchingItems };
      }
      return null;
    }).filter(Boolean) as NavDomain[];
  }, [navSearch]);

  return (
    <nav className="flex flex-col gap-3 px-2" aria-label="Main navigation">
      {/* 1. Contextual Simulation Mode Indicator */}
      {isSimulationRoute && !collapsed && (
        <div className="mx-1 mb-1 rounded-lg border border-primary/40 bg-primary/10 p-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-primary animate-pulse shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                Simulation Twin Active
              </p>
              <p className="text-[9px] text-muted-foreground truncate">
                Hypothetical what-if state isolated
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Contextual Project Workspace Navigation */}
      {focusedProject && !collapsed && (
        <div className="mx-1 mb-2 rounded-xl border border-primary/30 bg-primary/[0.04] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/20 text-primary">
                <FolderKanban className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-mono text-primary/80 uppercase tracking-wider">
                  PROJECT WORKSPACE
                </p>
                <p className="text-xs font-bold text-foreground truncate">{focusedProject.name}</p>
              </div>
            </div>
            <Link
              to="/app/projects"
              onClick={onNavigate}
              className="text-[9px] text-muted-foreground hover:text-foreground font-mono hover:underline"
            >
              Exit
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-1 pt-1 border-t border-border/40 text-[10px]">
            <Link
              to={`/app/projects/${activeProjectId}` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Overview
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/requirements` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Requirements
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/blueprint` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Blueprint
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/code-health` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Code Health
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/security` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Security
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/tests` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Tests
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/analytics` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Analytics
            </Link>
            <Link
              to={`/app/projects/${activeProjectId}/reports` as never}
              onClick={onNavigate}
              className="px-2 py-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground truncate"
            >
              • Reports
            </Link>
          </div>
        </div>
      )}

      {/* 3. Search Filter & Navigation Controls */}
      {!collapsed && (
        <div className="space-y-1.5 px-1 mb-1">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60 pointer-events-none" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search 30 domains & 90 pages..."
              className="w-full pl-8 pr-6 py-1 text-xs bg-muted/40 hover:bg-muted/60 focus:bg-background border border-border/40 focus:border-primary/50 rounded-lg placeholder:text-muted-foreground/60 text-foreground focus:outline-none transition-colors"
            />
            {navSearch && (
              <button
                type="button"
                onClick={() => setNavSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-mono"
              >
                ×
              </button>
            )}
          </div>
          <div className="flex items-center justify-between px-1.5 pt-0.5 text-[10px] text-muted-foreground border-b border-border/30 pb-1">
            <span className="font-semibold uppercase tracking-wider text-[9px] text-muted-foreground/80 flex items-center gap-1.5">
              <span>{filteredDomains.length} DOMAINS</span>
              {navSearch && <span className="text-primary font-mono text-[9px]">(filtered)</span>}
            </span>
            <button
              type="button"
              onClick={() => {
                const allOpen = NAV_DOMAINS.every((d) => expandedDomains[d.id]);
                const next: Record<string, boolean> = {};
                NAV_DOMAINS.forEach((d) => {
                  next[d.id] = !allOpen;
                });
                setExpandedDomains(next);
                try {
                  localStorage.setItem("vyron_nav_expanded_v5", JSON.stringify(next));
                } catch {
                  // ignore
                }
              }}
              className="hover:text-primary transition-colors text-[9px] font-mono hover:underline"
            >
              {NAV_DOMAINS.every((d) => expandedDomains[d.id]) ? "Collapse All" : "Expand All"}
            </button>
          </div>
        </div>
      )}

      {/* 4. Core Engineering Systems & Navigation Domains (Collapsible Accordions) */}
      {filteredDomains.map((domain) => {
        if (domain.adminOnly && !isAdmin) return null;
        const isSearching = Boolean(navSearch.trim());
        const isExpanded = isSearching ? true : (expandedDomains[domain.id] ?? true);
        const DomainIcon = domain.icon;
        const hasActiveChild = domain.items.some((item) =>
          item.exact
            ? pathname === item.to
            : pathname.startsWith(item.to) && !pathname.startsWith("/app/projects/new"),
        );

        return (
          <div key={domain.id} className="space-y-1">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => toggleDomain(domain.id)}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-muted-foreground/75 hover:text-foreground tracking-wider uppercase transition-colors rounded hover:bg-white/[0.03]"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <DomainIcon className="h-3.5 w-3.5 text-primary/70 shrink-0" />
                  <span className={cn("truncate", hasActiveChild ? "text-primary font-bold" : "")} title={domain.label}>
                    {domain.label}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-200 opacity-60 shrink-0",
                    isExpanded ? "transform rotate-0" : "transform -rotate-90",
                  )}
                />
              </button>
            ) : (
              <div className="h-px bg-border/40 my-1 mx-2" />
            )}

            {(isExpanded || collapsed) && (
              <div className={cn("space-y-0.5", !collapsed && "pl-1 sm:pl-1.5")}>
                {domain.items.map((item) => {
                  const active = item.exact
                    ? pathname === item.to
                    : pathname.startsWith(item.to) && !pathname.startsWith("/app/projects/new");
                  const isNewProject = item.to === "/app/projects/new";
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "relative flex items-center rounded-lg text-xs font-medium transition-all duration-200",
                        collapsed
                          ? "justify-center px-0 py-2.5 w-full"
                          : "px-3 py-2 gap-2.5",
                        active
                          ? "bg-[#0F969C]/20 text-white font-semibold shadow-[0_0_18px_rgba(15,150,156,0.35),inset_0_0_0_1px_rgba(15,150,156,0.5)]"
                          : "text-sidebar-foreground/75 hover:bg-white/[0.04] hover:text-white hover:shadow-[inset_0_0_0_1px_rgba(15,150,156,0.35)]",
                      )}
                    >
                      <item.icon className="size-4 shrink-0" aria-hidden />
                      {!collapsed ? (
                        <span className="flex-1 flex items-center justify-between min-w-0">
                          <span className="truncate">{item.label}</span>
                          {isNewProject && draftCount > 0 && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-mono leading-none">
                              {draftCount}
                            </span>
                          )}
                        </span>
                      ) : isNewProject && draftCount > 0 ? (
                        <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-amber-400 ring-2 ring-sidebar" />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function SidebarBody({
  collapsed,
  onNavigate,
}: {
  collapsed?: boolean | undefined;
  onNavigate?: (() => void) | undefined;
}) {
  return (
    <div className="flex h-full flex-col justify-between py-4 select-none">
      <div className={cn("px-4", collapsed && "flex justify-center px-0")}>
        <BrahmaLogo compact={collapsed} className={collapsed ? "justify-center" : ""} />
      </div>
      <div className="flex-1 overflow-y-auto space-y-4 my-2 px-1">
        <NavList collapsed={collapsed} onNavigate={onNavigate} />
      </div>
      {!collapsed ? (
        <div className="px-4 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-muted-foreground/60 font-mono">
          <span>COMMAND CENTER</span>
          <span className="text-[#0F969C]">v2.0</span>
        </div>
      ) : null}
    </div>
  );
}

function NotificationBell() {
  const [unreadNotifications, setUnreadNotifications] = useState([
    {
      id: "n1",
      title: "Critical vulnerability detected",
      detail: "Hardcoded JWT secret in VaultLedger auth module",
      time: "12m",
      category: "Security",
      unread: true,
    },
    {
      id: "n2",
      title: "Analysis completed",
      detail: "Aurora Payments Gateway health score 91",
      time: "1h",
      category: "Analysis",
      unread: true,
    },
    {
      id: "n3",
      title: "Report ready",
      detail: "MediSync executive summary is available",
      time: "3h",
      category: "Reports",
      unread: true,
    },
    {
      id: "n4",
      title: "Clarity warning threshold breached",
      detail: "Refund flow clarity index dropped to 48%",
      time: "5h",
      category: "Risk",
      unread: false,
    },
    {
      id: "n5",
      title: "System settings synchronized",
      detail: "Copilot model parameters re-routed",
      time: "1d",
      category: "System",
      unread: false,
    },
  ]);

  const unreadCount = unreadNotifications.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    setUnreadNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success("All notifications marked as read");
  };

  const handleMarkRead = (id: string) => {
    setUnreadNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8" aria-label="Notifications">
          <Bell className="size-4" aria-hidden />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex size-2 rounded-full bg-primary"></span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 border border-border bg-zinc-950">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">Notifications</span>
            {unreadCount > 0 && (
              <Badge className="h-4 text-[9px] bg-primary/20 text-primary border-none">
                {unreadCount} new
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              className="h-6 text-[10px] text-primary px-1.5"
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto divide-y divide-border/60">
          {unreadNotifications.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <CheckCircle2 className="size-8 text-muted-foreground/40 mx-auto" />
              <p className="text-xs text-muted-foreground font-medium">You&apos;re all caught up</p>
            </div>
          ) : (
            unreadNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n.id)}
                className={cn(
                  "p-3.5 block transition-colors cursor-pointer hover:bg-secondary/20",
                  n.unread ? "bg-primary/[0.02]" : "opacity-75",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {n.unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                    <p
                      className={cn(
                        "text-xs truncate text-foreground",
                        n.unread ? "font-bold" : "font-normal",
                      )}
                    >
                      {n.title}
                    </p>
                  </div>
                  <span className="shrink-0 text-[9px] text-muted-foreground">{n.time}</span>
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                  {n.detail}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <Badge variant="outline" className="text-[8px] px-1 h-4 border-border/80">
                    {n.category}
                  </Badge>
                  {n.unread && (
                    <span className="text-[9px] text-primary hover:underline">Mark read</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="border-t border-border p-2 text-center bg-zinc-950/60">
          <Link
            to="/app/notifications"
            className="block text-[10px] font-semibold text-primary hover:underline"
          >
            View all notifications history
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Breadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { projects: liveProjects } = useProjects();
  const availableProjects = liveProjects.length > 0 ? liveProjects : mockProjects;
  const crumbs = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts.map((part, index) => {
      const href = "/" + parts.slice(0, index + 1).join("/");
      const project = availableProjects.find((p) => p.id === part);
      return { label: project?.name ?? labelMap[part] ?? part, href };
    });
  }, [pathname, availableProjects]);

  return (
    <ol className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
      {crumbs.map((c, i) => (
        <li key={c.href} className="flex min-w-0 items-center gap-1">
          {i > 0 ? <ChevronRight className="size-3 shrink-0" aria-hidden /> : null}
          {i === crumbs.length - 1 ? (
            <span className="truncate text-foreground font-semibold">{c.label}</span>
          ) : (
            <Link to={c.href as never} className="truncate hover:text-foreground">
              {c.label}
            </Link>
          )}
        </li>
      ))}
    </ol>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  // Persistent Sidebar Width State (Clamped between 220px and 420px, default 280px to align with Command Center)
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    try {
      const stored = localStorage.getItem("vyron_sidebar_width");
      if (stored) {
        const val = parseInt(stored, 10);
        if (!isNaN(val) && val >= 220 && val <= 420) return val;
      }
    } catch {
      // ignore
    }
    return 280; // Optimal default width matching Command Center proportions
  });

  const [isResizing, setIsResizing] = useState(false);

  // Persistent Sidebar Collapsed State
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("vyron_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("vyron_sidebar_collapsed", String(collapsed));
    } catch {
      // ignore
    }
  }, [collapsed]);

  // Drag Resize Handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const handleDoubleClick = useCallback(() => {
    setSidebarWidth(280);
    try {
      localStorage.setItem("vyron_sidebar_width", "280");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.min(Math.max(e.clientX, 220), 420);
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      try {
        localStorage.setItem("vyron_sidebar_width", String(sidebarWidth));
      } catch {
        // ignore
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, sidebarWidth]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, ready, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { projects: liveProjects, draftCount } = useProjects();
  const {
    project: activeProjectData,
    projectId: activeProjectId,
    availableProjects,
    setActiveProject,
  } = useActiveProject();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isCommandCenter = pathname === "/app" || pathname === "/app/";

  // UI state for search dropdown
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // UI state for Command Palette and Keyboard Shortcuts Modal
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [paletteFilter, setPaletteFilter] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);

  useEffect(() => {
    if (ready) {
      if (!user) {
        try {
          sessionStorage.setItem("brahma_auth_redirect", pathname);
        } catch {
          // ignore sessionStorage restrictions
        }
        navigate({ to: "/login", replace: true });
      } else if (!user.onboarded && pathname !== "/onboarding") {
        navigate({ to: "/onboarding", replace: true });
      }
    }
  }, [ready, user, pathname, navigate]);

  // Global Copilot Realtime Event Listener & Five-Palette Theme Initialization
  useEffect(() => {
    copilotRealtimeListener.initialize();
    try {
      const savedPalette = localStorage.getItem("vyron_palette_theme");
      if (
        savedPalette &&
        ["navy", "royal-smoke", "obsidian-glow", "neon-dusk", "emerald-dark"].includes(savedPalette)
      ) {
        document.documentElement.setAttribute("data-vyron-theme", savedPalette);
      } else if (savedPalette === "midnight") {
        document.documentElement.setAttribute("data-vyron-theme", "navy");
      } else {
        document.documentElement.setAttribute("data-vyron-theme", "navy");
      }
    } catch {
      // ignore
    }
  }, []);

  // Global keyboard listeners for Cmd+K and ? and sequences
  useEffect(() => {
    let lastKey = "";
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        setPaletteFilter("");
        setPaletteIndex(0);
      }

      // Toggle shortcuts modal when user presses "?" (and isn't typing in an input)
      if (
        e.key === "?" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }

      // Theme toggle shortcut "t"
      if (
        e.key === "t" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        toggle();
        toast.info(`Theme toggled to ${theme === "light" ? "dark" : "light"} Mode`);
      }

      // Sidebar collapse toggle: Ctrl+B or Cmd+B or "["
      if (
        (e.key === "b" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "[" &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA")
      ) {
        e.preventDefault();
        setCollapsed((v) => !v);
      }

      // New project shortcut "n"
      if (
        e.key === "n" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        navigate({ to: "/app/projects/new" });
      }

      // Sequential go shortcut "g" then "d" (dashboard) or "g" then "p" (projects)
      if (
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        if (lastKey === "g" && e.key === "d") {
          e.preventDefault();
          navigate({ to: "/app" });
        }
        if (lastKey === "g" && e.key === "p") {
          e.preventDefault();
          navigate({ to: "/app/projects" });
        }
      }

      lastKey = e.key;
      // Reset sequence after 1s
      setTimeout(() => {
        if (lastKey === e.key) lastKey = "";
      }, 1000);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggle, theme, navigate]);

  // Click outside search container to close results popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeProject = activeProjectId || "all";

  // Mock global search index data matching Part 7 Requirements
  const searchIndex = useMemo(() => {
    return [
      {
        category: "Projects",
        title: "Aurora Payments Gateway",
        subtitle: "Fintech domain portal — healthy status",
        href: "/app/projects/brahma-core",
        badge: "brahma-core",
        icon: FolderKanban,
      },
      {
        category: "Projects",
        title: "MediSync Patient Portal",
        subtitle: "Healthcare clinical appointment scheduling",
        href: "/app/projects/medisync",
        badge: "medisync",
        icon: FolderKanban,
      },
      {
        category: "Projects",
        title: "Smart Campus Portal",
        subtitle: "University attendance and grades dashboard",
        href: "/app/projects/campusflow",
        badge: "campusflow",
        icon: FolderKanban,
      },
      {
        category: "Requirements",
        title: "FR-02 Retry settlements idempotently",
        subtitle: "Must retry failed settlements with idempotency keys",
        href: "/app/projects/brahma-core/requirements",
        badge: "brahma-core",
        icon: Sparkles,
      },
      {
        category: "Vulnerabilities",
        title: "Hardcoded signing secret in auth module",
        subtitle: "Critical risk — committed token string literal",
        href: "/app/projects/brahma-core/security",
        badge: "brahma-core",
        icon: ShieldAlert,
      },
      {
        category: "Reports",
        title: "Executive Summary — August PDF",
        subtitle: "Ready archive document by Priya Nair",
        href: "/app/reports",
        badge: "Global",
        icon: FileBarChart2,
      },
      {
        category: "Members",
        title: "Puli Phanindhra",
        subtitle: "Full Stack Developer & Cybersecurity Researcher",
        href: "/app/team",
        badge: "Editor",
        icon: Users,
      },
      {
        category: "Templates",
        title: "E-Commerce Gateway Blueprint",
        subtitle: "Acquirer settlement & merchant panel stack",
        href: "/app/studio/templates",
        badge: "Template",
        icon: BrahmaLogo,
      },
      {
        category: "Missions",
        title: "MSN-SETTLE-01: Zero-Loss Settlement Verification",
        subtitle: "Multi-step agentic mission verifying idempotent settlements",
        href: "/app/missions",
        badge: "Mission",
        icon: Compass,
      },
      {
        category: "Drift",
        title: "DFT-01: Settlement Engine Missing from Repository AST",
        subtitle: "Structural divergence between blueprint and observed source code",
        href: "/app/drift",
        badge: "Drift",
        icon: Layers,
      },
      {
        category: "Impact",
        title: "IMP-01: Direct & Transitive Blast Radius Analysis",
        subtitle: "Blast radius computation for payment gateway changes",
        href: "/app/impact",
        badge: "Impact",
        icon: Activity,
      },
      {
        category: "Decisions",
        title: "ADR-001: SHA-256 HMAC for Webhook Signatures",
        subtitle: "Cryptographically sealed architectural decision record",
        href: "/app/missions",
        badge: "ADR",
        icon: ShieldCheck,
      },
      {
        category: "Simulation",
        title: "SIM-01: 11 Concrete Anomaly Scenarios",
        subtitle: "Interactive failure injection and deterministic reset lab",
        href: "/app/simulation",
        badge: "Simulation",
        icon: Sparkles,
      },
      {
        category: "Datasets",
        title: "IEEE-CIS Fraud & Transaction Drift Benchmark",
        subtitle: "Kaggle benchmark partition with 12,480 live transactions",
        href: "/app/datasets",
        badge: "Dataset",
        icon: Database,
      },
      {
        category: "Plugins",
        title: "Claude-Inspired Extensibility Plugins",
        subtitle: "Manifest-governed plugins for analysis, GitHub, and reports",
        href: "/app/plugins",
        badge: "Plugin",
        icon: Puzzle,
      },
      {
        category: "Policies",
        title: "POL-SEC-01: Release Gate Blocking Rules",
        subtitle: "Deterministic release gating with formal exception governance",
        href: "/app/simulation",
        badge: "Policy",
        icon: ShieldAlert,
      },
    ];
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchIndex.filter(
      (item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, searchIndex]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate({ to: "/app/search", search: { q: searchQuery } });
  };

  // Command palette navigation options
  const paletteItems = useMemo(() => {
    const navs = [
      {
        label: "Go to Dashboard",
        href: "/app",
        shortcut: "g d",
        category: "Navigation",
        icon: LayoutDashboard,
      },
      {
        label: "Go to AI Tool Showcase",
        href: "/app/preview",
        shortcut: "",
        category: "Navigation",
        icon: Eye,
      },
      {
        label: "Go to GitHub Live Mirror",
        href: "/app/github",
        shortcut: "g g",
        category: "Navigation",
        icon: Github,
      },
      {
        label: "Go to AI Studio",
        href: "/app/studio",
        shortcut: "",
        category: "Navigation",
        icon: Sparkles,
      },
      {
        label: "Go to Projects",
        href: "/app/projects",
        shortcut: "g p",
        category: "Navigation",
        icon: FolderKanban,
      },
      {
        label: "Go to New Project",
        href: "/app/projects/new",
        shortcut: "n",
        category: "Navigation",
        icon: PlusCircle,
      },
      {
        label: "Go to Reports Library",
        href: "/app/reports",
        shortcut: "",
        category: "Navigation",
        icon: FileBarChart2,
      },
      {
        label: "Go to Workspace Integrations",
        href: "/app/integrations",
        shortcut: "",
        category: "Navigation",
        icon: Cable,
      },
      {
        label: "Go to Team Roster",
        href: "/app/team",
        shortcut: "",
        category: "Navigation",
        icon: Users,
      },
      {
        label: "Go to Activity Audit Log",
        href: "/app/activity",
        shortcut: "",
        category: "Navigation",
        icon: Activity,
      },
      {
        label: "Go to Export Center",
        href: "/app/exports",
        shortcut: "",
        category: "Navigation",
        icon: Download,
      },
      {
        label: "Go to Workspace Settings",
        href: "/app/settings",
        shortcut: "",
        category: "Navigation",
        icon: Settings,
      },
      {
        label: "Toggle Dark / Light Theme",
        action: () => toggle(),
        shortcut: "t",
        category: "Action",
        icon: Moon,
      },
      {
        label: "Invite Member to Workspace",
        href: "/app/team",
        shortcut: "",
        category: "Action",
        icon: Users,
      },
      {
        label: "Start New AI Blueprint",
        href: "/app/studio",
        shortcut: "",
        category: "Action",
        icon: Sparkles,
      },
      {
        label: "Open Copilot Full-Screen Studio",
        href: "/app/chat",
        shortcut: "c",
        category: "Intelligence Control Plane",
        icon: Bot,
      },
      {
        label: "Go to Engineering Missions",
        href: "/app/missions",
        shortcut: "g m",
        category: "Intelligence Control Plane",
        icon: Compass,
      },
      {
        label: "Run Architecture Drift Analysis",
        href: "/app/drift",
        shortcut: "g d",
        category: "Intelligence Control Plane",
        icon: Layers,
      },
      {
        label: "Run Change Impact Blast Radius",
        href: "/app/impact",
        shortcut: "g i",
        category: "Intelligence Control Plane",
        icon: Activity,
      },
      {
        label: "Open Engineering Simulation Lab",
        href: "/app/simulation",
        shortcut: "g s",
        category: "Intelligence Control Plane",
        icon: Sparkles,
      },
      {
        label: "Go to Plugin Platform",
        href: "/app/plugins",
        shortcut: "",
        category: "Extensibility",
        icon: Puzzle,
      },
      {
        label: "Go to Enterprise Connectors",
        href: "/app/connectors",
        shortcut: "",
        category: "Integrations",
        icon: Cable,
      },
      {
        label: "Go to Dataset Intelligence",
        href: "/app/datasets",
        shortcut: "",
        category: "Data Intelligence",
        icon: Database,
      },
      {
        label: "Open System Self-Diagnostics",
        href: "/app/settings",
        shortcut: "",
        category: "System Health",
        icon: ShieldCheck,
      },
    ];
    if (paletteFilter.trim() === "") return navs;
    return navs.filter(
      (item) =>
        item.label.toLowerCase().includes(paletteFilter.toLowerCase()) ||
        item.category.toLowerCase().includes(paletteFilter.toLowerCase()),
    );
  }, [paletteFilter, toggle]);

  // Navigate Command Palette items using keyboard
  const handlePaletteKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setPaletteIndex((prev) => (prev + 1) % paletteItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setPaletteIndex((prev) => (prev - 1 + paletteItems.length) % paletteItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = paletteItems[paletteIndex];
      if (selected) {
        if (selected.action) {
          selected.action();
        } else if (selected.href) {
          navigate({ to: selected.href as never });
        }
        setPaletteOpen(false);
      }
    } else if (e.key === "Escape") {
      setPaletteOpen(false);
    }
  };

  if (!ready) {
    return (
      <div
        className="relative flex min-h-screen items-center justify-center bg-background px-4"
        suppressHydrationWarning
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{ background: "var(--gradient-hero)" }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 grid-backdrop opacity-15"
          aria-hidden
        />
        <div
          className="surface rounded-2xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-border/80"
          suppressHydrationWarning
        >
          <Loader2 className="size-8 animate-spin mx-auto text-primary" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white" suppressHydrationWarning>Loading workspace</h3>
            <p className="text-xs text-muted-foreground" suppressHydrationWarning>
              Synchronizing credentials and loading active node...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-transparent text-foreground selection:bg-primary/25">
      {/* SIDEBAR FOR DESKTOP */}
      <aside
        style={{ width: collapsed ? 72 : sidebarWidth }}
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 border-r border-white/10 bg-[#0B0B0B]/75 backdrop-blur-xl shadow-[4px_0_24px_rgba(15,150,156,0.15)] lg:block glass-3d-surface relative group/sidebar",
          isResizing ? "transition-none select-none" : "transition-[width] duration-200",
        )}
      >
        <SidebarBody collapsed={collapsed} />

        {/* DRAG-TO-RESIZE HANDLE ACCORDING TO COMMAND CENTER */}
        {!collapsed && (
          <div
            onMouseDown={handleMouseDown}
            onDoubleClick={handleDoubleClick}
            className="absolute top-0 right-0 w-2.5 h-full -mr-1 z-30 cursor-col-resize select-none group/resizer flex items-center justify-center transition-colors"
            title="Drag to resize sidebar relative to Command Center (Double-click to reset to 280px)"
          >
            <div
              className={cn(
                "w-[2px] h-full transition-all duration-150",
                isResizing
                  ? "bg-[#0F969C] shadow-[0_0_10px_#0F969C]"
                  : "bg-transparent group-hover/resizer:bg-[#0F969C]/60 group-hover/resizer:shadow-[0_0_8px_rgba(15,150,156,0.4)]",
              )}
            />
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP DEMO BANNER */}
        <DemoBanner />

        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0B0B]/65 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.4)] glass-3d-surface max-w-full overflow-x-clip">
          <div className="flex items-center gap-2 px-3 py-2.5 sm:px-5">
            {/* MOBILE SHEET TRIGGER */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="size-4" aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 bg-[#0B0B0B]/90 backdrop-blur-2xl p-0 border-r border-white/10 shadow-[4px_0_30px_rgba(15,150,156,0.25)] glass-3d-surface"
              >
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SidebarBody onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            {/* SIDEBAR COLLAPSE TOGGLE */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" aria-hidden />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden />
              )}
            </Button>

            {/* PROJECTS SELECTOR (PERSISTENT ACTIVE IDENTITY - WORKSTREAM E) */}
            <div className="hidden sm:flex items-center gap-2">
              <Select
                value={activeProject}
                onValueChange={(v) => {
                  if (v === "all") {
                    navigate({ to: "/app/projects" });
                  } else {
                    setActiveProject(v, {
                      navigateToProject: pathname.startsWith("/app/projects/"),
                    });
                  }
                }}
              >
                <SelectTrigger
                  className="w-[210px] sm:w-[220px] h-8 text-xs bg-card/60 border-border/80"
                  aria-label="Project selector"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <FolderKanban className="size-3.5 text-primary shrink-0" />
                    <SelectValue placeholder="Select project" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border border-border max-h-[320px]">
                  <SelectItem value="all" className="font-semibold text-muted-foreground">
                    All projects
                  </SelectItem>
                  {availableProjects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="truncate">{p.name}</span>
                        <span className="text-[9px] uppercase px-1 py-0 rounded bg-muted/60 text-muted-foreground font-mono">
                          {p.origin}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {activeProjectData && (
                <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono">
                  <Badge variant="outline" className="text-[10px] uppercase font-mono px-1.5 py-0 border-primary/30 text-primary">
                    {activeProjectData.origin}
                  </Badge>
                  {activeProjectData.repoConnected && (
                    <Badge variant="secondary" className="text-[10px] font-mono px-1 py-0 flex items-center gap-1">
                      <Github className="size-2.5" />
                      {activeProjectData.default_branch || "main"}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* GLOBAL SEARCH IN HEADER WITH AUTOCOMPLETE RESULTS */}
            <div
              ref={searchContainerRef}
              className="relative hidden min-w-0 flex-1 xl:block max-w-xs 2xl:max-w-md"
            >
              <form onSubmit={handleSearchSubmit}>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  id="global-header-search"
                  name="globalSearch"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="Search projects, requirements, vulnerabilities (Press Enter)..."
                  className="pl-9 h-8 text-xs focus-visible:ring-primary/45"
                  aria-label="Search Input"
                />
              </form>

              {/* Autocomplete Results Panel */}
              {searchOpen && searchQuery.trim() !== "" && (
                <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl border border-border bg-zinc-950 shadow-2xl p-1 max-h-[360px] overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-xs text-muted-foreground">
                        No matches for &lsquo;{searchQuery}&rsquo;
                      </p>
                      <button
                        onClick={() => {
                          setSearchOpen(false);
                          navigate({ to: "/app/search", search: { q: searchQuery } });
                        }}
                        className="text-[10px] text-primary mt-1 font-semibold hover:underline"
                      >
                        Search all sections instead &rarr;
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5 p-1">
                      {/* Group results by Category */}
                      {Array.from(new Set(searchResults.map((r) => r.category))).map((cat) => (
                        <div key={cat} className="space-y-0.5">
                          <p className="px-2 py-1 text-[9px] font-bold text-muted-foreground/60 tracking-wider">
                            {cat.toUpperCase()}
                          </p>
                          {searchResults
                            .filter((r) => r.category === cat)
                            .map((res) => (
                              <button
                                key={res.title}
                                onClick={() => {
                                  setSearchOpen(false);
                                  navigate({ to: res.href as never });
                                }}
                                className="w-full flex items-center justify-between text-left px-2 py-1.5 rounded-lg hover:bg-secondary/40 text-xs transition-colors"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <res.icon className="size-3.5 shrink-0 text-muted-foreground" />
                                  <div className="min-w-0">
                                    <p className="font-semibold text-foreground truncate">
                                      {res.title}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground truncate leading-none mt-0.5">
                                      {res.subtitle}
                                    </p>
                                  </div>
                                </div>
                                <Badge
                                  variant="outline"
                                  className="text-[8px] px-1 h-4 shrink-0 max-w-[80px] truncate"
                                >
                                  {res.badge}
                                </Badge>
                              </button>
                            ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* HEADER RIGHT ACTIONS */}
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2 min-w-0">
              {/* Prominent RUN ANALYSIS Action */}
              <Button
                asChild
                size="sm"
                className="h-8 gap-1.5 bg-gradient-to-r from-teal-600 via-teal-500 to-cyan-600 hover:opacity-95 text-white font-bold text-xs shadow-md shadow-primary/25 border border-white/20 shrink-0"
              >
                <Link to="/app/analysis">
                  <Play className="size-3.5 fill-current text-white" />
                  <span className="hidden sm:inline">Run Analysis</span>
                </Link>
              </Button>

              {/* Quick Action: New Project */}
              <Button
                asChild
                size="sm"
                className="h-8 gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 text-xs font-semibold shrink-0"
              >
                <Link to="/app/projects/new">
                  <PlusCircle className="size-3.5" />
                  <span className="hidden xl:inline">New Project</span>
                  {draftCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-500/25 text-amber-300 border border-amber-500/50 text-[10px] font-mono">
                      {draftCount}
                    </span>
                  )}
                </Link>
              </Button>

              {/* Workspace Exit Button */}
              <WorkspaceExitButton className="shrink-0" />

              {/* FIGMA NEON SPECTRUM STATUS */}
              <div
                className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-sky-500/40 bg-sky-950/30 text-[10px] font-mono text-sky-300 shadow-[0_0_12px_rgba(0,180,216,0.2)] select-none shrink-0"
                title="Figma Design Tokens Spectrum: Neon Blue variations, Crimson Red, Dark Green, and Solar Gold"
              >
                <div className="flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-cyan-400" title="Neon Blue" />
                  <span className="size-1.5 rounded-full bg-rose-500" title="Crimson Red" />
                  <span className="size-1.5 rounded-full bg-emerald-500" title="Dark Green" />
                  <span className="size-1.5 rounded-full bg-amber-400" title="Solar Gold" />
                </div>
                <span className="text-[9px] font-semibold tracking-wider text-sky-200">FIGMA SPECTRUM</span>
              </div>

              {/* DEMO MODE SWITCH & TOGGLE */}
              <DemoModeToggle />

              {/* Keyboard info indicator */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground hidden 2xl:inline-flex shrink-0"
                onClick={() => setShortcutsOpen(true)}
                title="Keyboard Shortcuts (?)"
              >
                <Keyboard className="size-4" />
              </Button>

              {/* Command Palette palette launch icon */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground hidden 2xl:inline-flex shrink-0"
                onClick={() => {
                  setPaletteOpen(true);
                  setPaletteFilter("");
                  setPaletteIndex(0);
                }}
                title="Command Palette (Cmd+K)"
              >
                <Command className="size-4" />
              </Button>

              <NotificationBell />

              {/* FIVE-PALETTE THEME SELECTOR (PROJECT BRAHMA) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1.5 px-2 text-xs font-mono text-muted-foreground hover:text-foreground shrink-0"
                    title="Switch Five-Palette Theme Preset"
                  >
                    <Palette className="size-3.5 text-primary" />
                    <span className="hidden 2xl:inline text-[11px] font-semibold">Palette</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-zinc-950 border-border">
                  <DropdownMenuLabel className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
                    Five-Palette Presets
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      document.documentElement.setAttribute("data-vyron-theme", "navy");
                      localStorage.setItem("vyron_palette_theme", "navy");
                      toast.success("Switched to Dark & Elegant Navy (Default)");
                    }}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <span className="size-2.5 rounded-full bg-[#00D4FF]" />
                    <span>Dark Navy (Default Foundation)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      document.documentElement.setAttribute("data-vyron-theme", "royal-smoke");
                      localStorage.setItem("vyron_palette_theme", "royal-smoke");
                      toast.success("Switched to Royal Smoke palette");
                    }}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <span className="size-2.5 rounded-full bg-[#6DA5C0]" />
                    <span>Royal Smoke (AI & ATHER)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      document.documentElement.setAttribute("data-vyron-theme", "obsidian-glow");
                      localStorage.setItem("vyron_palette_theme", "obsidian-glow");
                      toast.success("Switched to Obsidian Glow palette");
                    }}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <span className="size-2.5 rounded-full bg-[#D9D9D9]" />
                    <span>Obsidian Glow (ATLAS Studio)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      document.documentElement.setAttribute("data-vyron-theme", "neon-dusk");
                      localStorage.setItem("vyron_palette_theme", "neon-dusk");
                      toast.success("Switched to Neon Dusk palette");
                    }}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <span className="size-2.5 rounded-full bg-[#00D4FF]" />
                    <span>Neon Dusk (Telemetry & Flow)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      document.documentElement.setAttribute("data-vyron-theme", "emerald-dark");
                      localStorage.setItem("vyron_palette_theme", "emerald-dark");
                      toast.success("Switched to Emerald Dark palette");
                    }}
                    className="flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <span className="size-2.5 rounded-full bg-[#00C896]" />
                    <span>Emerald Dark (WorkPulse & Collab)</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={toggle}
                aria-label="Toggle theme"
              >
                {theme === "light" ? (
                  <Moon className="size-4" aria-hidden />
                ) : (
                  <Sun className="size-4" aria-hidden />
                )}
              </Button>

              {/* USER PROFILE DROPDOWN */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-1.5 h-8">
                    <Avatar className="size-6">
                      <AvatarFallback className="bg-primary/15 text-[10px] text-primary">
                        {(user?.name ?? "PN")
                          .split(" ")
                          .map((s) => s[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-28 truncate text-xs font-semibold sm:block">
                      {user?.name ?? "Priya Nair"}
                    </span>
                    {user?.isDemo && (
                      <span className="text-[9px] font-bold text-amber-500 border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 rounded sm:inline hidden shrink-0 select-none uppercase tracking-wider">
                        Demo
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-zinc-950 border border-border">
                  <DropdownMenuLabel>
                    <p className="text-xs font-semibold text-foreground">
                      {user?.name ?? "Priya Nair"}
                    </p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {user?.email ?? "priya.nair@brahma.dev"}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge variant="outline" className="rounded-full text-[9px] px-1.5 py-0">
                        {user?.role ?? "Admin"}
                      </Badge>
                      {user?.isDemo && (
                        <Badge
                          variant="outline"
                          className="rounded-full text-[9px] px-1.5 py-0 border-amber-500/30 bg-amber-500/10 text-amber-400 font-bold uppercase tracking-wider"
                        >
                          Demo
                        </Badge>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/app/settings">
                      <Settings className="size-4 mr-2" aria-hidden /> Settings
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === "Admin" ? (
                    <DropdownMenuItem asChild>
                      <Link to="/app/admin">
                        <UserCog className="size-4 mr-2" aria-hidden /> Admin console
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      logout();
                      navigate({ to: "/login", replace: true });
                    }}
                  >
                    <LogOut className="size-4 mr-2" aria-hidden /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="border-t border-border/50 px-4 py-1.5 sm:px-5">
            <Breadcrumbs />
          </div>
        </header>

        {/* CONTENT PANEL */}
        <main
          className={cn(
            "mx-auto w-full flex-1 space-y-6 px-4 py-6 pb-24 sm:px-6 lg:pb-8 transition-[max-width] duration-200",
            isCommandCenter
              ? "max-w-[1720px] 2xl:max-w-[1920px]"
              : "max-w-[1500px]",
          )}
        >
          {children}
        </main>

        {/* MOBILE NAVIGATION BAR */}
        <nav
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-background/95 backdrop-blur lg:hidden"
          aria-label="Mobile navigation"
        >
          {navGroups[0].items.slice(0, 4).map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 text-[10px]",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* COMMAND PALETTE DIALOG OVERLAY (PART 3 FEATURE 1) */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-4 pt-[12vh]"
          onKeyDown={handlePaletteKeyDown}
        >
          <div className="w-full max-w-lg rounded-2xl border border-border bg-zinc-950 shadow-2xl overflow-hidden focus-trap flex flex-col">
            <div className="p-3 border-b border-border flex items-center gap-2">
              <Search className="size-4 text-muted-foreground shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Type command or search sections (Use arrows ↕ + Enter)..."
                className="w-full bg-transparent border-0 outline-none text-xs text-foreground placeholder:text-muted-foreground"
                value={paletteFilter}
                onChange={(e) => {
                  setPaletteFilter(e.target.value);
                  setPaletteIndex(0);
                }}
              />
              <button
                onClick={() => setPaletteOpen(false)}
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="max-h-[300px] overflow-y-auto p-1.5 space-y-1">
              {paletteItems.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs text-muted-foreground">No matching commands found.</p>
                </div>
              ) : (
                paletteItems.map((item, idx) => {
                  const highlighted = idx === paletteIndex;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.action) {
                          item.action();
                        } else if (item.href) {
                          navigate({ to: item.href as never });
                        }
                        setPaletteOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs transition-colors",
                        highlighted
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "hover:bg-secondary/40 text-foreground",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className="size-3.5" />
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[8px] h-4 uppercase">
                          {item.category}
                        </Badge>
                        {item.shortcut && (
                          <span className="text-[9px] font-mono text-muted-foreground bg-background/20 px-1 py-0.5 rounded border border-border/40">
                            {item.shortcut}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            <div className="bg-zinc-950/60 p-2 text-center text-[10px] text-muted-foreground border-t border-border flex justify-between px-4">
              <span>
                Use{" "}
                <kbd className="font-mono bg-secondary/80 px-1 py-0.5 rounded text-[8px]">↕</kbd> to
                select
              </span>
              <span>
                <kbd className="font-mono bg-secondary/80 px-1 py-0.5 rounded text-[8px]">
                  Enter
                </kbd>{" "}
                to select
              </span>
              <span>
                <kbd className="font-mono bg-secondary/80 px-1 py-0.5 rounded text-[8px]">ESC</kbd>{" "}
                to close
              </span>
            </div>
          </div>
        </div>
      )}

      {/* KEYBOARD SHORTCUTS HELP MODAL (PART 3 FEATURE 5) */}
      {shortcutsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-zinc-950 p-6 shadow-2xl relative space-y-4">
            <div className="flex justify-between items-center border-b border-border/80 pb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Keyboard Shortcuts</h3>
              </div>
              <button
                onClick={() => setShortcutsOpen(false)}
                className="text-muted-foreground hover:text-foreground shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-xs py-1 border-b border-border/40">
                <span className="text-muted-foreground">Open Command Palette</span>
                <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                  Ctrl+K / ⌘+K
                </kbd>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-border/40">
                <span className="text-muted-foreground">Toggle Theme (Dark / Light)</span>
                <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                  t
                </kbd>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-border/40">
                <span className="text-muted-foreground">Create New Project</span>
                <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                  n
                </kbd>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-border/40">
                <span className="text-muted-foreground">Go to Dashboard</span>
                <span className="flex gap-1">
                  <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                    g
                  </kbd>
                  <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                    d
                  </kbd>
                </span>
              </div>
              <div className="flex justify-between items-center text-xs py-1 border-b border-border/40">
                <span className="text-muted-foreground">Go to Projects</span>
                <span className="flex gap-1">
                  <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                    g
                  </kbd>
                  <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                    p
                  </kbd>
                </span>
              </div>
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-muted-foreground">Show Keyboard Shortcuts Help</span>
                <kbd className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-foreground border border-border">
                  ?
                </kbd>
              </div>
            </div>
            <div className="pt-2">
              <Button
                size="sm"
                className="w-full text-[10px]"
                variant="outline"
                onClick={() => setShortcutsOpen(false)}
              >
                Dismiss Help
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Dual-Mode AI Copilot Floating Pill and Drawer */}
      <CopilotFloatingButton />
      <CopilotDrawer />
    </div>
  );
}
