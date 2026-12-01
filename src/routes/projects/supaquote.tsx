import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Page, SiteFooter, SiteHeader } from "#/components/layout";
import { site } from "#/content";

const description =
	"An AI receptionist so owner-operated service businesses never miss a customer call.";

export const Route = createFileRoute("/projects/supaquote")({
	head: () => ({
		meta: [
			{ title: `Supaquote · ${site.name}` },
			{ name: "description", content: description },
			{ property: "og:title", content: `Supaquote · ${site.name}` },
			{ property: "og:description", content: description },
			{ property: "og:url", content: `${site.url}/projects/supaquote` },
		],
		links: [{ rel: "canonical", href: `${site.url}/projects/supaquote` }],
	}),
	component: Supaquote,
});

const shot = "block h-auto min-w-0 rounded-2xl shadow-[0_20px_50px_-24px_rgba(60,40,20,0.35)]";

function Supaquote() {
	return (
		<Page>
			<SiteHeader />
			<main>
				<section className="pt-16 pb-12">
					<Link
						to="/"
						hash="projects"
						className="link-quiet inline-flex min-h-11 items-center gap-2 text-sm"
					>
						← Back to projects
					</Link>
					<h1 className="m-0 mt-7 font-normal font-serif text-[clamp(56px,8vw,96px)] leading-none tracking-[-0.02em]">
						Supaquote
					</h1>
					<p className="m-0 mt-5 max-w-[620px] text-[21px] text-body leading-normal">
						{description}
					</p>
					<div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 font-mono text-[13px] text-muted">
						<span>Co-founder &amp; product engineer</span>
						<span>2023 – now</span>
						<a href="https://www.supaquote.com/" className="link-quiet">
							supaquote.com ↗
						</a>
					</div>
				</section>

				<a
					href="https://www.supaquote.com/"
					className="block no-underline"
					aria-label="Visit supaquote.com"
				>
					<div className="flex flex-wrap items-start justify-center gap-6 rounded-[20px] bg-panel-sand p-[clamp(24px,4vw,48px)]">
						<img
							src="/images/supaquote-call.webp"
							alt="Supaquote live call: the AI receptionist answering a plumbing customer and extracting details"
							width={1080}
							height={1416}
							className={`${shot} w-[300px] flex-[0_1_300px]`}
						/>
						<img
							src="/images/supaquote-dashboard.webp"
							alt="Supaquote dashboard with calls, leads needing attention and an AI call summary"
							width={2364}
							height={1242}
							className={`${shot} w-full flex-[1_1_420px] rounded-xl!`}
						/>
					</div>
				</a>

				<article className="max-w-[640px] pt-[72px] text-body text-lg leading-[1.7]">
					<H2 first>The idea</H2>
					<p className="m-0">
						If you run an HVAC, plumbing or cleaning business, you’re usually on a job when the
						phone rings. Every call you can’t pick up is a customer who might call the next company
						on the list.
					</p>
					<p className="m-0 mt-[18px]">
						Supaquote picks up for you. It answers in your voice and greeting, asks the right
						questions, and leaves you a clear summary so you can call back the ones that matter
						first. You keep your own number; calls only forward when you don’t answer.
					</p>

					<H2>What I built</H2>
					<p className="m-0">
						I co-founded Supaquote and work across the whole product, web and mobile. Some of the
						pieces I’m proudest of:
					</p>
					<ul className="m-0 mt-[18px] flex list-disc flex-col gap-3 pl-5">
						<Built title="AI-guided onboarding.">
							A short chat captures services, hours and service area, and that becomes the agent’s
							knowledge.
						</Built>
						<Built title="Voice-agent setup.">
							Provider-agnostic configuration, test calls before going live, and phone number and
							forwarding setup.
						</Built>
						<Built title="Lead follow-up.">
							Every call lands as a transcript, a summary and a task, flagged by urgency.
						</Built>
						<Built title="The architecture.">
							A staged design with human review and an audit trail at every step that matters.
						</Built>
					</ul>

					<H2>Built with</H2>
					<p className="m-0">
						React and React Native in a Turborepo monorepo, TypeScript end to end, Convex for the
						backend, Mastra for agents and Vapi for voice.
					</p>

					<H2>What’s next</H2>
					<p className="m-0">
						Taking Supaquote from answering calls to the whole job: scheduling, AI-assisted quotes,
						invoices, payments and a customer portal.
					</p>
				</article>

				<a
					href="https://pulse.jorgebaralt.com/"
					className="link-card mt-24 flex flex-wrap items-center justify-between gap-6 border-line border-y py-8"
				>
					<div>
						<div className="font-mono text-[13px] text-muted">Next project</div>
						<div className="mt-2 font-serif text-[44px] leading-none">Pulse →</div>
					</div>
					<span className="text-base text-body">Know how ready you are, every morning.</span>
				</a>
			</main>
			<SiteFooter bordered={false} />
		</Page>
	);
}

function H2({ first = false, children }: { first?: boolean; children: ReactNode }) {
	return (
		<h2
			className={`${first ? "mt-0" : "mt-16"} mb-4 font-normal font-serif text-[34px] text-ink leading-tight`}
		>
			{children}
		</h2>
	);
}

function Built({ title, children }: { title: string; children: ReactNode }) {
	return (
		<li>
			<strong className="font-semibold text-ink">{title}</strong> {children}
		</li>
	);
}
