import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "#/components/not-found";

// Prerendered to /404.html, which static hosts serve for unknown paths.
export const Route = createFileRoute("/404")({
	head: () => ({
		meta: [{ title: "Not found · Jorge Baralt" }, { name: "robots", content: "noindex" }],
	}),
	component: NotFound,
});
