import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { site } from "#/content";

export function Page({ children }: { children: ReactNode }) {
	return <div className="mx-auto max-w-[880px] px-7">{children}</div>;
}

/** Top bar. On the home page the nav scrolls in place; elsewhere it links back home. */
export function SiteHeader({ home = false }: { home?: boolean }) {
	const sections = [
		{ id: "projects", label: "Projects" },
		{ id: "work", label: "Work" },
		{ id: "contact", label: "Contact" },
	];

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 py-8">
			<Link
				to="/"
				hash={home ? "top" : undefined}
				className="link-quiet font-serif text-2xl text-ink!"
			>
				{site.name}
			</Link>
			<nav aria-label="Primary" className="flex flex-wrap gap-6 text-sm">
				{sections.map((s) => (
					<Link key={s.id} to="/" hash={s.id} className="link-quiet">
						{s.label}
					</Link>
				))}
			</nav>
		</header>
	);
}

export function SiteFooter({ bordered = true }: { bordered?: boolean }) {
	return (
		<footer
			className={
				bordered
					? "mt-24 flex flex-wrap justify-between gap-4 border-line border-t pt-7 pb-10 text-[13px] text-muted"
					: "mt-16 flex flex-wrap justify-between gap-4 pb-10 text-[13px] text-muted"
			}
		>
			<span>
				{site.name} · {site.location}
			</span>
			<span className="flex gap-5">
				<a className="link-quiet" href={site.links.linkedin}>
					LinkedIn
				</a>
				<a className="link-quiet" href={site.links.github}>
					GitHub
				</a>
			</span>
		</footer>
	);
}

/** Small mono caption: section labels, meta columns, dates. */
export function Mono({ className = "", children }: { className?: string; children: ReactNode }) {
	return <span className={`font-mono text-[13px] text-muted ${className}`}>{children}</span>;
}
