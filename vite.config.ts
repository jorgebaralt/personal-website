import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		tailwindcss(),
		tanstackStart({
			// The whole site is static: render every route to HTML at build time,
			// so dist/client can be served by any static host (Firebase, Vercel, …).
			prerender: {
				enabled: true,
				crawlLinks: true,
				failOnError: true,
				// `/?story=…` links open a modal on the home page; they are not separate pages.
				filter: (page) => !page.path.includes("?"),
			},
			// Static hosts serve 404.html for unknown paths.
			pages: [{ path: "/404", prerender: { enabled: true, outputPath: "/404.html" } }],
		}),
		viteReact(),
	],
});
