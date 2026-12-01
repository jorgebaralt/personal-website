import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { type Project, projects } from "#/content";

export const panelBg: Record<Project["panel"], string> = {
	sand: "bg-panel-sand",
	mint: "bg-panel-mint",
	stone: "bg-panel-stone",
};

/**
 * Project story in a native modal <dialog>: focus trap, Esc to close and
 * inert background come from the browser. `project` drives open/closed;
 * the last project stays rendered while the close transition plays.
 */
export function StoryDialog({ project, onClose }: { project?: Project; onClose: () => void }) {
	const ref = useRef<HTMLDialogElement>(null);
	const [shown, setShown] = useState(project);
	if (project && project !== shown) setShown(project);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (project && !dialog.open) {
			dialog.showModal();
			dialog.querySelector<HTMLElement>("#story-title")?.focus();
		}
		if (!project && dialog.open) dialog.close();
	}, [project]);

	// Switching stories from inside the modal starts the new one at the top.
	const slug = project?.slug;
	useEffect(() => {
		if (slug) ref.current?.scrollTo({ top: 0 });
	}, [slug]);

	return (
		// Clicks on the backdrop land on the <dialog> itself; Esc is handled natively.
		// biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users close with Esc or the close button
		<dialog
			ref={ref}
			aria-labelledby="story-title"
			className="story-dialog"
			onClose={onClose}
			onClick={(e) => {
				if (e.target === e.currentTarget) e.currentTarget.close();
			}}
		>
			{shown && <StoryContent project={shown} onDismiss={() => ref.current?.close()} />}
		</dialog>
	);
}

function StoryContent({ project, onDismiss }: { project: Project; onDismiss: () => void }) {
	const { story } = project;
	const next = projects[(projects.indexOf(project) + 1) % projects.length];

	return (
		<>
			<div className="sticky top-0 z-10 flex h-0 justify-end">
				<button
					type="button"
					onClick={onDismiss}
					aria-label="Close story"
					className="mt-3 mr-3 grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-paper/90 text-ink backdrop-blur transition-colors hover:bg-white"
				>
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						aria-hidden="true"
					>
						<path d="M6 6l12 12M18 6 6 18" />
					</svg>
				</button>
			</div>

			<div className="px-[clamp(20px,5vw,56px)] pt-[clamp(48px,7vw,72px)] pb-[clamp(28px,4vw,40px)]">
				{/* Initial focus lands on the title (read out by screen readers), not the close button. */}
				<h2
					id="story-title"
					tabIndex={-1}
					className="m-0 font-normal outline-none font-serif text-[clamp(48px,7vw,80px)] leading-none tracking-[-0.02em]"
				>
					{project.title}
				</h2>
				<p className="m-0 mt-4 max-w-[560px] text-body text-xl leading-normal">{story.tagline}</p>
				<div className="mt-6 flex flex-wrap gap-x-7 gap-y-2 font-mono text-[13px] text-muted">
					{story.facts.map((fact) => (
						<span key={fact}>{fact}</span>
					))}
					{project.href && (
						<a href={project.href} className="link-quiet">
							{project.hrefLabel ?? project.href} ↗
						</a>
					)}
				</div>

				{story.images.length > 0 && (
					<div
						className={`mt-9 flex flex-wrap items-start justify-center gap-5 rounded-[20px] p-[clamp(20px,4vw,40px)] ${panelBg[project.panel]}`}
					>
						{story.images.map((image) => (
							<img
								key={image.src}
								src={image.src}
								alt={image.alt}
								width={image.width}
								height={image.height}
								loading="lazy"
								className={
									image.fit === "phone"
										? "block h-auto w-[260px] min-w-0 flex-[0_1_260px] rounded-2xl shadow-[0_20px_50px_-24px_rgba(40,30,20,0.35)]"
										: "block h-auto w-full min-w-0 flex-[1_1_420px] rounded-xl shadow-[0_20px_50px_-24px_rgba(40,30,20,0.35)]"
								}
							/>
						))}
					</div>
				)}

				<div className="max-w-[620px] pt-12 text-[17px] text-body leading-[1.7]">
					{story.sections.map((section, i) => (
						<section key={section.heading} className={i === 0 ? "" : "mt-12"}>
							<h3 className="m-0 mb-3.5 font-normal font-serif text-[30px] text-ink leading-tight">
								{section.heading}
							</h3>
							{section.paragraphs?.map((p, j) => (
								<p key={p} className={j === 0 ? "m-0" : "m-0 mt-4"}>
									{p}
								</p>
							))}
							{section.list && (
								<ul className="m-0 mt-4 flex list-disc flex-col gap-3 pl-5">
									{section.list.map((item) => (
										<li key={item.title}>
											<strong className="font-semibold text-ink">{item.title}</strong> {item.text}
										</li>
									))}
								</ul>
							)}
						</section>
					))}
				</div>

				{next !== project && (
					<Link
						to="/"
						search={{ story: next.slug }}
						replace
						resetScroll={false}
						className="link-card mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-line border-t pt-7"
					>
						<div>
							<div className="font-mono text-[13px] text-muted">Next project</div>
							<div className="mt-2 font-serif text-[40px] leading-none">{next.title} →</div>
						</div>
						<span className="text-base text-body">{next.story.tagline}</span>
					</Link>
				)}
			</div>
		</>
	);
}
