import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { Folder, History, LockKeyhole, Shield, Terminal } from "@/components/icons";
import DashboardPreview from "@/components/landing/dashboard-preview";
import ProductPage, { Bar, Line, Lines } from "@/components/landing/product-page";
import { isSelfHosted } from "@/lib/self-hosted";
import { CLOUD_URL, SECRETS_DOCS_URL as DOCS } from "@/lib/site";

// Below the fold: split the install tabs' client JS out of the landing
// bundle. SSR stays on (the default), so the panel HTML, layout and
// no-JS content are unchanged -- only its chunk loads separately.
const InstallTabs = dynamic(() => import("@/components/landing/install-tabs"));

// Instance routing is determined at request time, including on self-hosted installs.
export const revalidate = 0;

export const metadata = {
  title: "Envi Secrets: secrets manager for your agents and your team",
  description: "Give each agent its own identity and access. It asks before it uses a secret, every use is recorded, and keys stay out of chat.",
  alternates: { canonical: "https://envisecrets.com/secrets" },
};

const RATES = [
  ["Individual", "$0 for one person and 3 agents"],
  ["PayGo", "$0.40 per additional person per month, unlimited agents"],
  ["Team", "First month free, then $4/month for unlimited members and agents"],
];

export default async function SecretsPage() {
  if (await isSelfHosted()) redirect("/dashboard");

  return <ProductPage
    id="secrets"
    headline={["Secrets manager", "for your agents", "and your team"]}
    lede="Each agent gets its own identity and asks before it uses a secret. Envi records every use and keeps keys out of chat."
    second={{ label: "Self-host", href: "#pricing" }}
    note="Free for one person. No card needed."
    picture={<DashboardPreview />}
    tour={{
      title: "Control what each agent can use",
      steps: [
        { id: "secrets", title: "Give each agent its own access", text: "Connect your coder, reviewer and deployer as separate agents. Choose the projects and environments each one needs. Revoke one without rotating keys for the rest.",
          picture: <><Bar icon={<Folder />}>northwind-api</Bar>
            {["development", "staging", "production"].map((env) => <div className="tour-line" key={env}>{env}<span className="masked">••••••••••</span><LockKeyhole /></div>)}
            <div className="tour-command"><Terminal />envi run -- npm start</div></> },
        { id: "access", title: "Approve each task", text: "When an agent needs secrets, allow the task once, always allow it, or deny it. Envi asks again if the code changes. Production asks every time. You can turn asking off for an agent you trust.",
          picture: <><Bar icon={<Shield />}>Approval requests</Bar>
            <Line name="coder" detail="npm run dev" value="Always allowed" /><Line name="reviewer" detail="npm test" value="Allowed once" /><Line name="deployer" detail="npm run deploy" value="Waiting" /></> },
        { id: "audit", title: "See every use", text: "Envi records requests, approvals and denials with the agent and time. Secret values never appear in the log.",
          picture: <><Bar icon={<History />}>Audit log</Bar>
            <Line name="Task approved" detail="coder in development" value="2m ago" /><Line name="Secrets requested" detail="coder in development" value="14m ago" />
            <Line name="Command denied" detail="reviewer in staging" value="1h ago" /><Line name="Command allowed" detail="deployer in production" value="3h ago" /></> },
      ],
    }}
    points={{
      title: "Limit how keys are used",
      items: [
        { title: "One place to answer", text: "Requests from every project wait in the bell. Envi can also email you and notify your browser." },
        { title: "See what it will do", text: "The agent shows the exact command, what it’s for and the secrets it needs. Allow it once, or always." },
        { title: "Changed code asks again", text: "Always allow covers the code you approved. If the code changes, the agent has to ask again." },
      ],
      more: { label: "Read the agent guide", href: `${DOCS}/agents` },
    }}
    setup={{
      id: "install", title: "Connect your first agent", text: "Install the CLI, connect an agent over MCP, and approve its first task.",
      content: <InstallTabs />,
      more: [{ label: "Self-hosting guide", href: `${DOCS}/self-hosting` }, { label: "CLI installation", href: `${DOCS}/installation` }],
    }}
    cost={{
      title: "What does it cost?",
      options: [
        { name: "Envi Cloud", price: "From $0", text: "Let Envi handle hosting and updates.", list: <dl className="cloud-rates">{RATES.map(([name, rate]) => <div key={name}><dt>{name}</dt><dd>{rate}</dd></div>)}</dl>, action: { label: "Start on Envi Cloud", href: `${CLOUD_URL}/auth` } },
        { name: "Self-hosted", price: "Free", text: "Run on your own server or deploy on Boxd. Boxd bills separately for the machine.", list: <Lines items={["Unlimited people, projects and agents", "Data stays on your server", "CLI commands for updates and backups"]} />, action: { label: "Self-host with Boxd", href: "/boxd-setup" }, more: { label: "Set up your own server", href: `${DOCS}/self-hosting#what-you-need` } },
      ],
    }}
  />;
}
