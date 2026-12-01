import { Link } from "@tanstack/react-router";
import { Page, SiteFooter, SiteHeader } from "#/components/layout";

export function NotFound() {
	return (
		<Page>
			<SiteHeader />
			<main className="py-24">
				<h1 className="m-0 font-normal font-serif text-[clamp(44px,6.4vw,72px)] leading-[1.04] tracking-[-0.02em]">
					Nothing <span className="text-accent italic">here</span>.
				</h1>
				<p className="mt-6 text-body text-lg">
					That page doesn’t exist. <Link to="/">Go back home</Link>.
				</p>
			</main>
			<SiteFooter />
		</Page>
	);
}
