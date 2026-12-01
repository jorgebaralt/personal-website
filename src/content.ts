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
		{ text: "Leading frontend for payments at Sleeper" },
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

export const work = [
	{
		years: "2025 – now",
		role: "Senior Software Engineer, Sleeper",
		summary:
			"Leading frontend on payments: wallet, deposits, payouts and a v1-to-v2 migration. Also helped build an AI Slack bot that triages bug reports, proposes fixes and opens pull requests for human review.",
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
