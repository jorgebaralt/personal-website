// Everything the site says lives here, so copy edits never touch layout code.

export const site = {
	name: "Jorge Baralt",
	location: "Orlando, FL",
	url: "https://jorgebaralt.com",
	email: "jorgebaraltq@gmail.com",
	description:
		"Software engineer in Orlando building products people open every day. React, React Native and TypeScript; seven years at Sleeper; co-founder of Supaquote.",
	links: {
		linkedin: "https://linkedin.com/in/jorgebaralt",
		github: "https://github.com/jorgebaralt",
		// Drop a PDF at public/resume.pdf and set this to "/resume.pdf" to show the Résumé link.
		resume: null as string | null,
	},
} as const;

export const now: Array<{ text: string; link?: { label: string; href: string }; after?: string }> =
	[
		{ text: "Leading frontend for real-money products at Sleeper: League Dues and Matchup Challenges" },
		{
			text: "Co-founding ",
			link: { label: "Supaquote", href: "https://www.supaquote.com/" },
			after: ", an AI receptionist for service businesses",
		},
		{
			text: "Running a private beta of ",
			link: { label: "Pulse", href: "https://pulse.jorgebaralt.com/" },
			after: ", my health app for iPhone",
		},
	];

// Side projects. Each card's "Read the story" opens `story` in a modal.
// To add screenshots: put the file in public/images/ and append to `story.images`
// (`fit: "phone"` for tall phone shots, `"wide"` for desktop/web shots).
// To add details: append to `story.sections` (paragraphs and/or a bold-lead list).

export type StoryImage = {
	src: string;
	alt: string;
	width: number;
	height: number;
	fit: "phone" | "wide";
};

export type StorySection = {
	heading: string;
	paragraphs?: string[];
	list?: Array<{ title: string; text: string }>;
};

export type Project = {
	slug: string;
	title: string;
	href?: string;
	hrefLabel?: string;
	summary: string;
	meta: string[];
	panel: "sand" | "mint" | "stone";
	story: {
		tagline: string;
		facts: string[];
		images: StoryImage[];
		sections: StorySection[];
	};
};

export const projects: Project[] = [
	{
		slug: "supaquote",
		title: "Supaquote",
		href: "https://www.supaquote.com/",
		hrefLabel: "supaquote.com",
		summary:
			"An AI voice receptionist for owner-operated service businesses. When the owner can’t pick up, it answers, qualifies the lead and sends a summary. I built the AI-guided onboarding, the voice-agent setup and the architecture behind it.",
		meta: ["Co-founder · 2023–now", "React · React Native", "Convex · Mastra · Vapi"],
		panel: "sand",
		story: {
			tagline:
				"An AI receptionist so owner-operated service businesses never miss a customer call.",
			facts: ["Co-founder & product engineer", "2023 – now"],
			images: [
				{
					src: "/images/supaquote-call.webp",
					alt: "Supaquote live call: the AI receptionist answering a plumbing customer and extracting details",
					width: 1080,
					height: 1416,
					fit: "phone",
				},
				{
					src: "/images/supaquote-dashboard.webp",
					alt: "Supaquote dashboard with calls, leads needing attention and an AI call summary",
					width: 2364,
					height: 1242,
					fit: "wide",
				},
			],
			sections: [
				{
					heading: "The idea",
					paragraphs: [
						"If you run an HVAC, plumbing or cleaning business, you’re usually on a job when the phone rings. Every call you can’t pick up is a customer who might call the next company on the list.",
						"Supaquote picks up for you. It answers in your voice and greeting, asks the right questions, and leaves you a clear summary so you can call back the ones that matter first. You keep your own number; calls only forward when you don’t answer.",
					],
				},
				{
					heading: "What I built",
					paragraphs: [
						"I co-founded Supaquote and work across the whole product, web and mobile. Some of the pieces I’m proudest of:",
					],
					list: [
						{
							title: "AI-guided onboarding.",
							text: "A short chat captures services, hours and service area, and that becomes the agent’s knowledge.",
						},
						{
							title: "Voice-agent setup.",
							text: "Provider-agnostic configuration, test calls before going live, and phone number and forwarding setup.",
						},
						{
							title: "Lead follow-up.",
							text: "Every call lands as a transcript, a summary and a task, flagged by urgency.",
						},
						{
							title: "The architecture.",
							text: "A staged design with human review and an audit trail at every step that matters.",
						},
					],
				},
				{
					heading: "Built with",
					paragraphs: [
						"React and React Native in a Turborepo monorepo, TypeScript end to end, Convex for the backend, Mastra for agents and Vapi for voice.",
					],
				},
				{
					heading: "What’s next",
					paragraphs: [
						"Taking Supaquote from answering calls to the whole job: scheduling, AI-assisted quotes, invoices, payments and a customer portal.",
					],
				},
			],
		},
	},
	{
		slug: "pulse",
		title: "Pulse",
		href: "https://pulse.jorgebaralt.com/",
		hrefLabel: "pulse.jorgebaralt.com",
		summary:
			"An iPhone and Apple Watch app that turns your health data into three morning scores: readiness, calories and sleep. You can log a meal by just describing it, and it merges Apple Health and Fitbit into one view.",
		meta: ["Solo · Private beta", "iOS · watchOS", "Apple Health · AI"],
		panel: "mint",
		story: {
			tagline: "Know how ready you are, every morning.",
			facts: ["Solo project", "Private beta"],
			images: [
				{
					src: "/images/pulse-home.webp",
					alt: "Pulse iPhone app home screen with fitness rings, readiness score and sleep",
					width: 662,
					height: 1380,
					fit: "phone",
				},
			],
			sections: [
				{
					heading: "The idea",
					paragraphs: [
						"Pulse turns your health data into three morning scores: readiness, calories and sleep, so you know at a glance how hard to push today.",
						"You can log a meal by just describing it, and it merges Apple Health and Fitbit into one view.",
					],
				},
				{
					heading: "Built with",
					paragraphs: [
						"A native iPhone and Apple Watch app, built on Apple Health data, with AI for logging meals.",
					],
				},
			],
		},
	},
	{
		slug: "servify",
		title: "Servify",
		href: "https://servify.jorgebaralt.com/",
		hrefLabel: "servify.jorgebaralt.com",
		summary:
			"My first launch: a marketplace connecting people with local providers for home services, food and car care. I owned the mobile app and took it from design to release on iOS and Android.",
		meta: ["Co-creator · 2018", "React Native · Node.js", "Firebase"],
		panel: "stone",
		story: {
			tagline: "A marketplace for local home services, food and car care.",
			facts: ["Co-creator", "2018"],
			images: [
				{
					src: "/images/servify-home.webp",
					alt: "Servify home page: search by service or category, set over a house at dusk",
					width: 1800,
					height: 1125,
					fit: "wide",
				},
				{
					src: "/images/servify-mobile.webp",
					alt: "Servify on a phone: the search form and top categories",
					width: 780,
					height: 1688,
					fit: "phone",
				},
				{
					src: "/images/servify-listings.webp",
					alt: "Servify listings near Orlando, Florida, with category, price level, rating and reviews",
					width: 1800,
					height: 1125,
					fit: "wide",
				},
				{
					src: "/images/servify-service.webp",
					alt: "A Servify service page for an auto repair shop with photo gallery, description, contact button and map",
					width: 1800,
					height: 1125,
					fit: "wide",
				},
			],
			sections: [
				{
					heading: "The idea",
					paragraphs: [
						"Servify was my first launch: a marketplace connecting people with local providers for home services, food and car care.",
						"I owned the mobile app and took it from design to release on iOS and Android.",
					],
				},
				{
					heading: "What it does",
					list: [
						{
							title: "Find a service.",
							text: "Search by name or pick a category, then browse what’s available near you.",
						},
						{
							title: "Compare providers.",
							text: "Every listing shows its category, price level, rating and number of reviews.",
						},
						{
							title: "Get in touch.",
							text: "Service pages have a photo gallery, a description, the location on a map and a way to contact the provider.",
						},
						{
							title: "List your own.",
							text: "Providers can publish their services to reach more customers.",
						},
					],
				},
				{
					heading: "Built with",
					paragraphs: [
						"A React Native app for iOS and Android, a React web app, and a Node.js and Firebase backend.",
					],
				},
			],
		},
	},
];

export const work = [
	{
		years: "2025 – now",
		role: "Senior Software Engineer, Sleeper",
		summary:
			"Leading frontend for real-money products: League Dues (SleeperSafe) and Matchup Challenges, from the wallet, deposits and payouts to head-to-head buy-ins, plus a v1-to-v2 dues migration. Now building Fantasy MLB. Also helped build an AI Slack bot that triages bug reports, proposes fixes and opens pull requests for human review.",
	},
	{
		years: "2019 – 2025",
		role: "Software Engineer, Sleeper",
		summary:
			"First frontend hire outside the founders. Brought the web app to parity with mobile and helped scale the product to 4M+ users.",
	},
	{
		years: "2018 – 2019",
		role: "Mobile App Developer, Deloitte",
		summary: "Shipped cross-platform apps to the App Store and Google Play.",
	},
] as const;
