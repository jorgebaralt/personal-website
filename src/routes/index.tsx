import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Mono, Page, SiteFooter, SiteHeader } from "#/components/layout";
import { now, site, work } from "#/content";

export const Route = createFileRoute("/")({
	head: () => ({ links: [{ rel: "canonical", href: `${site.url}/` }] }),
	component: Home,
});

function Home() {
	return (
		<Page>
			<SiteHeader home />
			<main id="top">
				<Intro />
				<RightNow />
				<Projects />
				<Work />
				<Contact />
			</main>
			<SiteFooter />
		</Page>
	);
}

const display = "m-0 font-normal font-serif";
const h2 = `${display} text-[44px] tracking-[-0.01em]`;

function Intro() {
	return (
		<section className="pt-[88px] pb-[72px]">
			<img
				src="/images/jorge.webp"
				alt="Jorge Baralt"
				width={88}
				height={88}
				className="block size-[88px] rounded-full object-cover object-[center_20%]"
			/>
			<h1
				className={`${display} mt-9 text-[clamp(44px,6.4vw,72px)] leading-[1.04] tracking-[-0.02em]`}
			>
				Hi, I’m Jorge. I build <span className="text-accent italic">products</span> people open
				every day.
			</h1>
			<div className="mt-8 flex max-w-[640px] flex-col gap-[18px] text-body text-lg leading-[1.65]">
				<p className="m-0">
					I’m a software engineer in Orlando, working mostly in React, React Native and TypeScript.
					For the last seven years I’ve been at <a href="https://sleeper.com">Sleeper</a>, where I
					was the first frontend hire outside the founding team and helped grow the app to more than
					4 million people.
				</p>
				<p className="m-0">
					Outside of work I like building my own things, lately with AI and voice. Below are a few
					of them.
				</p>
			</div>
			<div className="mt-10 flex flex-wrap gap-6 text-[15px]">
				<a href={`mailto:${site.email}`}>Email</a>
				<a href={site.links.linkedin}>LinkedIn</a>
				<a href={site.links.github}>GitHub</a>
				{site.links.resume && <a href={site.links.resume}>Résumé</a>}
			</div>
		</section>
	);
}

function RightNow() {
	return (
		<section aria-labelledby="now-h" className="border-line border-t pt-8 pb-6">
			<h2 id="now-h" className="m-0 mb-5 font-mono font-normal text-[13px] text-muted">
				Right now
			</h2>
			<ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-[17px] leading-normal">
				{now.map((item) => (
					<li key={item.text} className="flex items-baseline gap-3.5">
						<span
							aria-hidden="true"
							className="size-[7px] flex-none -translate-y-0.5 rounded-full bg-accent"
						/>
						<span>
							{item.text}
							{item.link && <a href={item.link.href}>{item.link.label}</a>}
							{item.after}
						</span>
					</li>
				))}
			</ul>
		</section>
	);
}

function Projects() {
	return (
		<section id="projects" className="scroll-mt-6 pt-24">
			<div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
				<h2 className={h2}>Things I’ve built</h2>
				<Mono>Side projects</Mono>
			</div>

			<div className="flex flex-col gap-14">
				<article>
					<a
						href="https://www.supaquote.com/"
						className="link-card block"
						aria-label="Visit supaquote.com"
					>
						<div className="overflow-hidden rounded-[20px] bg-panel-sand px-[clamp(20px,4.5vw,40px)] pt-[clamp(20px,4.5vw,40px)]">
							<img
								src="/images/supaquote-dashboard.webp"
								alt="Supaquote dashboard showing today’s calls, captured leads and an AI call summary"
								width={2364}
								height={1242}
								className="block h-auto w-full rounded-t-xl shadow-[0_24px_60px_-24px_rgba(60,40,20,0.35)]"
							/>
						</div>
					</a>
					<ProjectDetails
						title="Supaquote"
						href="https://www.supaquote.com/"
						meta={["Co-founder · 2023–now", "React · React Native", "Convex · Mastra · Vapi"]}
						actions={
							<>
								<ActionLink href="https://www.supaquote.com/">Visit supaquote.com ↗</ActionLink>
								<Link
									to="/projects/supaquote"
									className="link-quiet inline-flex min-h-11 items-center"
								>
									Read the story →
								</Link>
							</>
						}
					>
						An AI voice receptionist for owner-operated service businesses. When the owner can’t
						pick up, it answers, qualifies the lead and sends a summary. I built the AI-guided
						onboarding, the voice-agent setup and the architecture behind it.
					</ProjectDetails>
				</article>

				<article>
					<a
						href="https://pulse.jorgebaralt.com/"
						className="link-card block"
						aria-label="Visit Pulse"
					>
						<div className="flex h-[460px] justify-center overflow-hidden rounded-[20px] bg-panel-mint px-7 pt-12">
							<img
								src="/images/pulse-home.webp"
								alt="Pulse iPhone app home screen with fitness rings, readiness score and sleep"
								width={662}
								height={1380}
								className="block h-auto w-[300px] self-start drop-shadow-[0_30px_40px_rgba(15,60,55,0.22)]"
							/>
						</div>
					</a>
					<ProjectDetails
						title="Pulse"
						href="https://pulse.jorgebaralt.com/"
						meta={["Solo · Private beta", "iOS · watchOS", "Apple Health · AI"]}
						actions={
							<ActionLink href="https://pulse.jorgebaralt.com/">
								Visit pulse.jorgebaralt.com ↗
							</ActionLink>
						}
					>
						An iPhone and Apple Watch app that turns your health data into three morning scores:
						readiness, calories and sleep. You can log a meal by just describing it, and it merges
						Apple Health and Fitbit into one view.
					</ProjectDetails>
				</article>

				<article>
					<div className="flex justify-center rounded-[20px] bg-panel-stone px-7 py-10">
						<div className="grid w-full max-w-[420px] grid-cols-3 gap-2.5">
							{servifyTiles.map((tile) => (
								<div
									key={tile.label}
									className="flex flex-col gap-6 rounded-2xl bg-white px-4 py-[18px]"
								>
									<svg
										width="22"
										height="22"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
										aria-hidden="true"
									>
										{tile.icon}
									</svg>
									<div className="font-medium text-sm">{tile.label}</div>
								</div>
							))}
						</div>
					</div>
					<ProjectDetails
						title="Servify"
						meta={["Co-creator · 2018", "React Native · Node.js", "Firebase"]}
					>
						My first launch: a marketplace connecting people with local providers for home services,
						food and car care. I owned the mobile app and took it from design to release on iOS and
						Android.
					</ProjectDetails>
				</article>
			</div>
		</section>
	);
}

const servifyTiles = [
	{
		label: "Home",
		icon: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
	},
	{ label: "Food", icon: <path d="M7 2v8a2 2 0 0 0 4 0V2M9 10v12M17 2c-1.7 1.3-3 3.7-3 7h3v13" /> },
	{
		label: "Auto",
		icon: (
			<>
				<path d="M5 17h14M3 13l2-6h14l2 6v4H3z" />
				<circle cx="7" cy="17" r="2" />
				<circle cx="17" cy="17" r="2" />
			</>
		),
	},
];

function ProjectDetails({
	title,
	href,
	meta,
	actions,
	children,
}: {
	title: string;
	href?: string;
	meta: string[];
	actions?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="mt-[22px] flex flex-wrap gap-x-8 gap-y-2">
			<div className="min-w-0 flex-[1_1_320px]">
				<h3 className="m-0 font-semibold text-[22px] tracking-[-0.01em]">
					{href ? (
						<a href={href} className="link-card">
							{title} ↗
						</a>
					) : (
						title
					)}
				</h3>
				<p className="m-0 mt-2.5 text-base text-body leading-[1.6]">{children}</p>
				{actions && <div className="mt-3.5 flex flex-wrap gap-5 text-[15px]">{actions}</div>}
			</div>
			<div className="flex-[0_1_200px] font-mono text-muted text-xs leading-[1.9]">
				{meta.map((line) => (
					<div key={line}>{line}</div>
				))}
			</div>
		</div>
	);
}

function ActionLink({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a href={href} className="inline-flex min-h-11 items-center">
			{children}
		</a>
	);
}

function Work() {
	return (
		<section id="work" className="scroll-mt-6 pt-[120px]">
			<h2 className={`${h2} mb-7`}>Where I’ve worked</h2>
			<div className="flex flex-col border-line border-b">
				{work.map((job) => (
					<div
						key={job.role}
						className="flex flex-wrap gap-x-7 gap-y-1.5 border-line border-t py-6"
					>
						<div className="flex-[0_0_120px] pt-[3px] font-mono text-[13px] text-muted">
							{job.years}
						</div>
						<div className="min-w-0 flex-[1_1_400px]">
							<div className="font-medium text-[17px]">{job.role}</div>
							<p className="m-0 mt-2 text-[15px] text-body leading-[1.6]">{job.summary}</p>
						</div>
					</div>
				))}
			</div>
			<p className="m-0 mt-5 text-muted text-sm">
				Studied Computer Science at the University of Central Florida. Most at home in React, React
				Native, TypeScript, Node and, lately, AI agents.
			</p>
		</section>
	);
}

function Contact() {
	return (
		<section id="contact" className="scroll-mt-6 pt-[120px]">
			<h2 className={`${display} text-[clamp(40px,5.6vw,64px)] leading-[1.05] tracking-[-0.015em]`}>
				Say <span className="text-accent italic">hi</span>.
			</h2>
			<p className="m-0 mt-5 max-w-[560px] text-body text-lg leading-[1.6]">
				I’m always happy to talk about products, React Native, or whatever you’re building. The best
				way to reach me is <a href={`mailto:${site.email}`}>{site.email}</a>.
			</p>
		</section>
	);
}
