import { createFileRoute, Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { HeroInk } from "#/components/hero-ink";
import { Mono, Page, SiteFooter, SiteHeader } from "#/components/layout";
import { StoryDialog } from "#/components/story-dialog";
import { now, type Project, projects, site, work } from "#/content";

type HomeSearch = { story?: string };

export const Route = createFileRoute("/")({
	// `?story=<slug>` opens that project's story, so stories can be linked to
	// and the back button closes them. Unknown slugs are dropped.
	validateSearch: (search: Record<string, unknown>): HomeSearch =>
		typeof search.story === "string" && projects.some((p) => p.slug === search.story)
			? { story: search.story }
			: {},
	head: () => ({ links: [{ rel: "canonical", href: `${site.url}/` }] }),
	component: Home,
});

function Home() {
	const { story } = Route.useSearch();
	const navigate = Route.useNavigate();

	// The page is prerendered without a story; open the modal only after hydration.
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => setHydrated(true), []);
	const active = hydrated ? projects.find((p) => p.slug === story) : undefined;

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
			<StoryDialog
				project={active}
				onClose={() => {
					if (story) navigate({ search: {}, replace: true, resetScroll: false });
				}}
			/>
		</Page>
	);
}

const display = "m-0 font-normal font-serif";
const h2 = `${display} text-[44px] tracking-[-0.01em]`;

function Intro() {
	return (
		<section className="relative isolate pt-[88px] pb-[72px]">
			<HeroInk />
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
				{projects.map((project) => (
					<article key={project.slug}>
						<ProjectVisual project={project} />
						<ProjectDetails project={project} />
					</article>
				))}
			</div>
		</section>
	);
}

/** The artwork above each card. Wrapped in a link when the project has a site. */
function ProjectVisual({ project }: { project: Project }) {
	const art = visuals[project.slug];
	if (!project.href) return art;
	return (
		<a href={project.href} className="link-card block" aria-label={`Visit ${project.hrefLabel}`}>
			{art}
		</a>
	);
}

const visuals: Record<string, ReactNode> = {
	supaquote: (
		<div className="overflow-hidden rounded-[20px] bg-panel-sand px-[clamp(20px,4.5vw,40px)] pt-[clamp(20px,4.5vw,40px)]">
			<img
				src="/images/supaquote-dashboard.webp"
				alt="Supaquote dashboard showing today’s calls, captured leads and an AI call summary"
				width={2364}
				height={1242}
				className="block h-auto w-full rounded-t-xl shadow-[0_24px_60px_-24px_rgba(60,40,20,0.35)]"
			/>
		</div>
	),
	pulse: (
		<div className="flex h-[460px] justify-center overflow-hidden rounded-[20px] bg-panel-mint px-7 pt-12">
			<img
				src="/images/pulse-home.webp"
				alt="Pulse iPhone app home screen with fitness rings, readiness score and sleep"
				width={662}
				height={1380}
				className="block h-auto w-[300px] self-start drop-shadow-[0_30px_40px_rgba(15,60,55,0.22)]"
			/>
		</div>
	),
	servify: (
		<div className="relative overflow-hidden rounded-[20px] bg-panel-stone px-[clamp(20px,4.5vw,40px)] pt-[clamp(20px,4.5vw,40px)]">
			<img
				src="/images/servify-home.webp"
				alt="Servify home page: search by service or category, set over a house at dusk"
				width={1800}
				height={1125}
				loading="lazy"
				className="block h-auto w-full rounded-t-xl shadow-[0_24px_60px_-24px_rgba(40,30,20,0.35)] sm:w-[82%]"
			/>
			<img
				src="/images/servify-mobile.webp"
				alt="Servify on a phone: the search form and top categories"
				width={780}
				height={1688}
				loading="lazy"
				className="absolute right-[clamp(20px,4.5vw,40px)] bottom-0 hidden h-auto w-[24%] translate-y-[18%] rounded-[20px] border-[5px] border-ink shadow-[0_24px_50px_-20px_rgba(40,30,20,0.45)] sm:block"
			/>
		</div>
	),
};

function ProjectDetails({ project }: { project: Project }) {
	return (
		<div className="mt-[22px] flex flex-wrap gap-x-8 gap-y-2">
			<div className="min-w-0 flex-[1_1_320px]">
				<h3 className="m-0 font-semibold text-[22px] tracking-[-0.01em]">
					{project.href ? (
						<a href={project.href} className="link-card">
							{project.title} ↗
						</a>
					) : (
						project.title
					)}
				</h3>
				<p className="m-0 mt-2.5 text-base text-body leading-[1.6]">{project.summary}</p>
				<div className="mt-3.5 flex flex-wrap gap-5 text-[15px]">
					{project.href && (
						<a href={project.href} className="inline-flex min-h-11 items-center">
							Visit {project.hrefLabel} ↗
						</a>
					)}
					<Link
						to="/"
						search={{ story: project.slug }}
						resetScroll={false}
						className="link-quiet inline-flex min-h-11 items-center"
					>
						Read the story →
					</Link>
				</div>
			</div>
			<div className="flex-[0_1_200px] font-mono text-muted text-xs leading-[1.9]">
				{project.meta.map((line) => (
					<div key={line}>{line}</div>
				))}
			</div>
		</div>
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
