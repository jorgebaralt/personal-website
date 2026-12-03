import { useEffect, useRef } from "react";

/*
 * Cursor ink for the hero: moving the pointer stirs a small fluid simulation,
 * and a field of fine grain dots shows wherever there is ink. The ink fades
 * a few seconds after the pointer stops.
 *
 * Adapted from Journl's marketing hero ink (MIT, https://github.com/atomly/journl),
 * with a thinner trail, the site's blue palette and only the Canvas 2D renderer.
 */

type Grain = [
	x: number,
	y: number,
	cell: number,
	fx: number,
	fy: number,
	noise: number,
	size: number,
];
type Sample = { x: number; y: number; now: number };
type Brush = Sample & { dx: number; dy: number };

const COLOR_STEPS = 11;
const OPACITY_STEPS = 8;
const MAX_CANVAS_PIXELS = 1_400_000;
const MAX_DRAWN_GRAINS = 2_200;
const MAX_POINTER_SAMPLES = 12;
const FADE_DELAY_MS = 2_600;

// Accent blue → violet → teal, so the ink reads as part of the page.
const palette = ramp([
	[39, 71, 232],
	[112, 72, 214],
	[14, 138, 160],
]);

function ramp(stops: ReadonlyArray<readonly [number, number, number]>) {
	return Array.from({ length: COLOR_STEPS }, (_, index) => {
		const position = (index * (stops.length - 1)) / (COLOR_STEPS - 1);
		const start = Math.min(stops.length - 2, Math.floor(position));
		const t = position - start;
		const from = stops[start] ?? stops[0];
		const to = stops[start + 1] ?? from;
		return `rgb(${from.map((c, i) => Math.round(c + ((to[i] ?? c) - c) * t)).join(" ")})`;
	});
}

function at(field: Float32Array, i: number) {
	return field[i] ?? 0;
}

function mountInk(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
	const motion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
	const coarse = window.matchMedia("(pointer: coarse)");
	const batches = Array.from({ length: COLOR_STEPS * OPACITY_STEPS }, () => [] as Grain[]);
	const samples: Sample[] = [];

	let width = 0;
	let height = 0;
	let columns = 0;
	let rows = 0;
	let stride = 0;
	let step = 0;
	let frame = 0;
	let last = 0;
	let lastInk = Number.NEGATIVE_INFINITY;
	let travel = 0;
	let visible = true;
	let previous: Brush | null = null;
	let grain: Grain[] = [];
	let u = new Float32Array(0);
	let v = u;
	let sourceU = u;
	let sourceV = u;
	let pressure = u;
	let nextPressure = u;
	let divergence = u;
	let curl = u;
	let dyeA = u;
	let dyeB = u;
	let oldA = u;
	let oldB = u;
	let edge = u;
	let peak = u;

	const canAnimate = () => visible && !document.hidden && !motion.matches && !coarse.matches;

	function measure() {
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		const scale = Math.min(
			2,
			window.devicePixelRatio,
			Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, width * height)),
		);
		canvas.width = Math.floor(width * scale);
		canvas.height = Math.floor(height * scale);
		ctx.setTransform(scale, 0, 0, scale, 0, 0);

		step = Math.max(8, width / 120, height / 90);
		columns = Math.ceil(width / step);
		rows = Math.ceil(height / step);
		stride = columns + 2;
		const field = () => new Float32Array(stride * (rows + 2));
		u = field();
		v = field();
		sourceU = field();
		sourceV = field();
		pressure = field();
		nextPressure = field();
		divergence = field();
		curl = field();
		dyeA = field();
		dyeB = field();
		oldA = field();
		oldB = field();
		edge = field();
		peak = field();

		grain = [];
		const spacing = Math.max(2.4, Math.sqrt((width * height) / 110_000));
		for (let y = 0; y < height; y += spacing)
			for (let x = 0; x < width; x += spacing) {
				if (Math.random() < 0.2) continue;
				const px = x + Math.random() * spacing;
				const py = y + Math.random() * spacing;
				const gx = Math.min(columns + 0.5, px / step + 1);
				const gy = Math.min(rows + 0.5, py / step + 1);
				const left = Math.floor(gx);
				const top = Math.floor(gy);
				grain.push([
					px,
					py,
					left + top * stride,
					gx - left,
					gy - top,
					Math.random(),
					0.7 + Math.random() * 0.9,
				]);
			}
		// Shuffle so a saturated frame drops grain evenly instead of clipping one side.
		for (let i = grain.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[grain[i], grain[j]] = [grain[j] as Grain, grain[i] as Grain];
		}
		previous = null;
	}

	function interpolate(a: Float32Array, i: number, x: number, y: number) {
		const top = at(a, i) * (1 - x) + at(a, i + 1) * x;
		const bottom = at(a, i + stride) * (1 - x) + at(a, i + stride + 1) * x;
		return top + (bottom - top) * y;
	}

	function sample(a: Float32Array, gridX: number, gridY: number) {
		const x = Math.max(0.5, Math.min(columns + 0.5, gridX));
		const y = Math.max(0.5, Math.min(rows + 0.5, gridY));
		const left = Math.floor(x);
		const top = Math.floor(y);
		return interpolate(a, left + top * stride, x - left, y - top);
	}

	/** Add velocity (and some swirl) in a disc around a grid point. */
	function push(x: number, y: number, vx: number, vy: number, radius: number, spin: number) {
		for (
			let j = Math.max(1, Math.floor(y - radius));
			j <= Math.min(rows, Math.ceil(y + radius));
			j++
		)
			for (
				let k = Math.max(1, Math.floor(x - radius));
				k <= Math.min(columns, Math.ceil(x + radius));
				k++
			) {
				const dx = k - x;
				const dy = j - y;
				const d2 = (dx * dx + dy * dy) / (radius * radius);
				if (d2 >= 1) continue;
				const i = k + j * stride;
				const w = (1 - d2) ** 2;
				u[i] = at(u, i) + (vx - dy * spin) * w;
				v[i] = at(v, i) + (vy + dx * spin) * w;
			}
	}

	/** Add ink in a disc around a point in CSS pixels; `mix` picks the color. */
	function tint(x: number, y: number, radius: number, mix: number, amount: number) {
		const gx = x / step + 1;
		const gy = y / step + 1;
		const r = radius / step;
		for (let j = Math.max(1, Math.floor(gy - r)); j <= Math.min(rows, Math.ceil(gy + r)); j++)
			for (
				let k = Math.max(1, Math.floor(gx - r));
				k <= Math.min(columns, Math.ceil(gx + r));
				k++
			) {
				const distance = Math.hypot(k - gx, j - gy) / r;
				if (distance >= 1) continue;
				const i = k + j * stride;
				const weight = Math.sin(Math.PI * (1 - distance) * 0.52);
				dyeA[i] = Math.min(2.2, at(dyeA, i) + amount * weight * (1 - mix));
				dyeB[i] = Math.min(2.2, at(dyeB, i) + amount * weight * mix);
			}
	}

	/** One step of a small stable-fluids solver: advect, confine vorticity, project. */
	function advance(dt: number) {
		sourceU.set(u);
		sourceV.set(v);
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				const x = k - at(sourceU, i) * dt;
				const y = j - at(sourceV, i) * dt;
				u[i] = sample(sourceU, x, y) * 0.985;
				v[i] = sample(sourceV, x, y) * 0.985;
				curl[i] =
					0.5 *
					(at(sourceV, i + 1) -
						at(sourceV, i - 1) -
						at(sourceU, i + stride) +
						at(sourceU, i - stride));
			}
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				const gx = Math.abs(at(curl, i + 1)) - Math.abs(at(curl, i - 1));
				const gy = Math.abs(at(curl, i + stride)) - Math.abs(at(curl, i - stride));
				const force = (at(curl, i) * dt * 0.38) / (Math.hypot(gx, gy) + 0.001);
				u[i] = at(u, i) + gy * force;
				v[i] = at(v, i) - gx * force;
			}
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				divergence[i] = 0.5 * (at(u, i + 1) - at(u, i - 1) + at(v, i + stride) - at(v, i - stride));
			}
		pressure.fill(0);
		nextPressure.fill(0);
		for (let pass = 0; pass < 8; pass++) {
			for (let j = 1; j <= rows; j++)
				for (let k = 1; k <= columns; k++) {
					const i = k + j * stride;
					nextPressure[i] =
						0.25 *
						(at(pressure, i - 1) +
							at(pressure, i + 1) +
							at(pressure, i - stride) +
							at(pressure, i + stride) -
							at(divergence, i));
				}
			[pressure, nextPressure] = [nextPressure, pressure];
		}
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				const pu = at(u, i) - 0.5 * (at(pressure, i + 1) - at(pressure, i - 1));
				const pv = at(v, i) - 0.5 * (at(pressure, i + stride) - at(pressure, i - stride));
				u[i] = Math.max(-120, Math.min(120, pu));
				v[i] = Math.max(-120, Math.min(120, pv));
			}

		oldA.set(dyeA);
		oldB.set(dyeB);
		const fade = Math.exp(-dt * 1.9);
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				const x = k - at(u, i) * dt;
				const y = j - at(v, i) * dt;
				dyeA[i] = sample(oldA, x, y) * fade;
				dyeB[i] = sample(oldB, x, y) * fade;
			}
	}

	function draw() {
		ctx.clearRect(0, 0, width, height);
		for (let j = 1; j <= rows; j++)
			for (let k = 1; k <= columns; k++) {
				const i = k + j * stride;
				const right = i + 1;
				const below = i + stride;
				peak[i] = Math.max(
					at(dyeA, i) + at(dyeB, i),
					at(dyeA, right) + at(dyeB, right),
					at(dyeA, below) + at(dyeB, below),
					at(dyeA, below + 1) + at(dyeB, below + 1),
				);
				edge[i] =
					Math.abs(at(dyeA, right) - at(dyeA, i - 1)) +
					Math.abs(at(dyeB, below) - at(dyeB, i - stride));
			}
		let drawn = 0;
		for (const dot of grain) {
			const [, , index, x, y, noise] = dot;
			const threshold = 0.1 + noise * 0.7;
			if (at(peak, index) < threshold) continue;
			const a = interpolate(dyeA, index, x, y);
			const b = interpolate(dyeB, index, x, y);
			const density = a + b;
			if (density < threshold) continue;
			const rim = interpolate(edge, index, x, y);
			const alpha = Math.min(0.85, density * 0.4 + rim * 0.22) * (0.45 + noise * 0.55);
			const opacity = Math.round(alpha * OPACITY_STEPS) - 1;
			if (opacity < 0) continue;
			const color = Math.round((b / density) * (COLOR_STEPS - 1));
			batches[color * OPACITY_STEPS + opacity]?.push(dot);
			if (++drawn === MAX_DRAWN_GRAINS) break;
		}
		// One fill per color and opacity instead of one per grain.
		for (let color = 0; color < COLOR_STEPS; color++) {
			ctx.fillStyle = palette[color] ?? "";
			for (let opacity = 0; opacity < OPACITY_STEPS; opacity++) {
				const dots = batches[color * OPACITY_STEPS + opacity];
				if (!dots?.length) continue;
				ctx.globalAlpha = (opacity + 1) / OPACITY_STEPS;
				ctx.beginPath();
				for (const [x, y, , , , , size] of dots) ctx.rect(x, y, size, size);
				ctx.fill();
				dots.length = 0;
			}
		}
		ctx.globalAlpha = 1;
	}

	function follow(point: Sample, box: DOMRect, frameTime: number) {
		const x = point.x - box.left;
		const y = point.y - box.top;
		if (!previous) {
			previous = { dx: 0, dy: 0, now: point.now, x, y };
			return;
		}
		const old = previous;
		const deltaX = x - old.x;
		const deltaY = y - old.y;
		const distance = Math.hypot(deltaX, deltaY);
		if (distance < 2) return;
		const dx = deltaX / distance;
		const dy = deltaY / distance;
		previous = { dx, dy, now: point.now, x, y };
		if (distance > Math.max(160, width * 0.4)) return;

		const energy = Math.min(1, distance / Math.max(7, point.now - old.now) / 1.4);
		const turn = old.dx * dy - old.dy * dx;
		// A thin brush: roughly a third of Journl's.
		const radius = Math.max(12, Math.min(34, width * 0.035)) * (0.7 + energy * 0.5);
		const steps = Math.ceil(distance / Math.max(3, radius * 0.25));
		for (let s = 1; s <= steps; s++) {
			const t = s / steps;
			const px = old.x + deltaX * t;
			const py = old.y + deltaY * t;
			travel += distance / steps;
			tint(
				px - dx * radius * 0.3,
				py - dy * radius * 0.3,
				radius,
				0.5 + 0.49 * Math.sin(travel * 0.011),
				0.42 + energy * 0.3,
			);
			const strength = (3 + energy * 10) / Math.sqrt(steps);
			push(px / step + 1, py / step + 1, dx * strength, dy * strength, radius / step, turn * 2);
			if (Math.abs(turn) > 0.28 || energy > 0.56) {
				const side =
					Math.abs(turn) > 0.28 ? Math.sign(turn) : Math.sin(travel * 0.026) > 0 ? 1 : -1;
				push(
					(px - dy * side * radius * 0.6) / step + 1,
					(py + dx * side * radius * 0.6) / step + 1,
					0,
					0,
					(radius / step) * 0.85,
					side * (1.6 + energy * 2.4),
				);
			}
		}
		lastInk = frameTime;
	}

	function tick(now: number) {
		frame = 0;
		if (!canAnimate()) return clear();
		// ~40fps is plenty for ink and halves the solver cost on 120Hz screens.
		if (last && now - last < 24) {
			frame = requestAnimationFrame(tick);
			return;
		}
		if (samples.length) {
			const box = canvas.getBoundingClientRect();
			for (const point of samples) follow(point, box, now);
			samples.length = 0;
		}
		if (now - lastInk > FADE_DELAY_MS) return clear(false);
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.033;
		last = now;
		advance(dt);
		draw();
		frame = requestAnimationFrame(tick);
	}

	function clear(resetPointer = true) {
		cancelAnimationFrame(frame);
		frame = 0;
		last = 0;
		samples.length = 0;
		lastInk = Number.NEGATIVE_INFINITY;
		if (resetPointer) previous = null;
		u.fill(0);
		v.fill(0);
		dyeA.fill(0);
		dyeB.fill(0);
		ctx.clearRect(0, 0, width, height);
	}

	function onPointerMove(event: PointerEvent) {
		if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
		if (!canAnimate()) return;
		const box = canvas.getBoundingClientRect();
		const inside =
			event.clientX >= box.left &&
			event.clientX <= box.right &&
			event.clientY >= box.top &&
			event.clientY <= box.bottom;
		if (!inside) {
			previous = null;
			return;
		}
		// Keep the latest position if the pointer outruns the render loop.
		samples[Math.min(samples.length, MAX_POINTER_SAMPLES - 1)] = {
			now: event.timeStamp,
			x: event.clientX,
			y: event.clientY,
		};
		if (!frame) frame = requestAnimationFrame(tick);
	}
	const resetPointer = () => {
		previous = null;
		samples.length = 0;
	};
	const onVisibilityChange = () => {
		if (document.hidden) clear();
	};
	const onPreferenceChange = () => clear();

	measure();
	const sizeObserver = new ResizeObserver(() => {
		if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
			clear();
			measure();
		}
	});
	sizeObserver.observe(canvas);
	const visibilityObserver = new IntersectionObserver(([entry]) => {
		visible = Boolean(entry?.isIntersecting);
		if (!visible) clear();
	});
	visibilityObserver.observe(canvas);
	motion.addEventListener("change", onPreferenceChange);
	coarse.addEventListener("change", onPreferenceChange);
	document.addEventListener("visibilitychange", onVisibilityChange);
	document.documentElement.addEventListener("pointerleave", resetPointer);
	window.addEventListener("pointermove", onPointerMove, { passive: true });

	return () => {
		clear();
		sizeObserver.disconnect();
		visibilityObserver.disconnect();
		motion.removeEventListener("change", onPreferenceChange);
		coarse.removeEventListener("change", onPreferenceChange);
		document.removeEventListener("visibilitychange", onVisibilityChange);
		document.documentElement.removeEventListener("pointerleave", resetPointer);
		window.removeEventListener("pointermove", onPointerMove);
	};
}

/** Decorative canvas; place it inside a `relative isolate` hero. */
export function HeroInk() {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		return mountInk(canvas, ctx);
	}, []);

	return (
		// biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex is not focusable
		<canvas ref={ref} aria-hidden="true" className="hero-ink" />
	);
}
