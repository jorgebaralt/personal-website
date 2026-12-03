import { useEffect, useRef } from "react";

/*
 * Grid for the hero. A faint line grid shows wherever there is "ink", a small
 * fluid simulation that fades over a few seconds. A few thin blue lines wander the
 * grid on their own: each appears, runs 1–3 cells at a time along the cell
 * borders with a quarter turn between runs, then fades out and reappears
 * somewhere else. They leave ink as they go, so the grid shows around them and
 * fades behind them. Moving the pointer adds ink too.
 *
 * The fluid is adapted from Journl's marketing hero ink (MIT,
 * https://github.com/atomly/journl); the grid and the blue tracer are new.
 */

type Sample = { x: number; y: number; now: number };
type Brush = Sample & { dx: number; dy: number };
type Point = { x: number; y: number };
type TrailPoint = Point & { t: number };
type Tracer = {
	head: Point;
	// Unit direction of the current run.
	dx: number;
	dy: number;
	// The corner it is heading to, and how many runs it makes before fading out.
	next: Point | null;
	runsLeft: number;
	// Lifecycle: wait to appear, move, then fade out (opacity 1 → 0) and wait again.
	appearAt: number;
	fadeStart: number | null;
	trail: TrailPoint[];
};

const SHADES = 12;
// Grid pitch in CSS pixels. Lines are split into pieces so they fade smoothly.
const CELL = 56;
const PIECES_PER_CELL = 4;
// Ink density below this draws nothing.
const THRESHOLD = 0.15;
// How far the darkest grid line goes from paper to ink (1 = full black).
const MAX_DARKNESS = 0.07;
// Blue tracers: how many at once, color, width, peak opacity and speed in px/s.
const TRACERS = 3;
const TRACER_COLOR = "rgb(39 71 232)";
const TRACER_WIDTH = 1;
const TRACER_OPACITY = 0.3;
const TRACER_SPEED = 240;
// Each tail is at most this long in px, fading from the head to its end.
const TRAIL_LENGTH = 100;
// Each run is 1 to this many cells, then it turns. A tracer makes a few runs,
// fades out, and reappears elsewhere after a short wait.
const MAX_RUN_CELLS = 3;
const RUNS = [3, 6] as const;
const FADE_OUT_MS = 450;
const RESPAWN_MS = [800, 3200] as const;
// The ink the tracer leaves, so the grid shows around it: radius in px and
// amount per frame (it fades as the fluid does, so this sets how far it shows).
const TRACER_INK_RADIUS = CELL * 1.2;
const TRACER_INK = 0.12;
// How fast ink fades, per second. Higher keeps the visible grid close to the line.
const INK_FADE = 3.5;
const MAX_CANVAS_PIXELS = 1_400_000;
const MAX_POINTER_SAMPLES = 12;
const FADE_DELAY_MS = 2_600;

// Shades from just off the paper color (thin ink) toward the ink color (dense ink).
const PAPER = [251, 251, 249] as const;
const INK = [22, 22, 26] as const;
const shades = Array.from({ length: SHADES }, (_, index) => {
	const t = ((index + 1) / SHADES) * MAX_DARKNESS;
	return `rgb(${PAPER.map((c, i) => Math.round(c + ((INK[i] ?? c) - c) * t)).join(" ")})`;
});

function at(field: Float32Array, i: number) {
	return field[i] ?? 0;
}

function mountInk(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
	const motion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
	const coarse = window.matchMedia("(pointer: coarse)");
	const batches = Array.from({ length: SHADES }, () => [] as number[]);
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
	// Grid line pieces as flat [x1, y1, x2, y2, field index, fx, fy] records.
	let pieces = new Float32Array(0);
	// Grid origin, so lines sit on the content column's left edge.
	let originX = 0;
	let tracers: Tracer[] = [];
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

	const canAnimate = () => visible && !document.hidden && !motion.matches;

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
		ctx.lineCap = "square";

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

		// Anchor the grid to the content column so a vertical line runs along the text edge.
		originX = ((width - Math.min(width, 880)) / 2 + 28) % CELL;
		const records: number[] = [];
		const piece = CELL / PIECES_PER_CELL;
		const addPiece = (x1: number, y1: number, x2: number, y2: number) => {
			const gx = Math.max(0.5, Math.min(columns + 0.5, (x1 + x2) / 2 / step + 1));
			const gy = Math.max(0.5, Math.min(rows + 0.5, (y1 + y2) / 2 / step + 1));
			const left = Math.floor(gx);
			const top = Math.floor(gy);
			records.push(x1, y1, x2, y2, left + top * stride, gx - left, gy - top);
		};
		// Lines sit on half pixels so a 1px stroke stays crisp.
		for (let x = originX; x <= width; x += CELL)
			for (let y = 0; y < height; y += piece) addPiece(x + 0.5, y, x + 0.5, y + piece);
		for (let y = 0; y <= height; y += CELL)
			for (let x = originX - CELL; x < width; x += piece) addPiece(x, y + 0.5, x + piece, y + 0.5);
		pieces = Float32Array.from(records);
		tracers = [];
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
		const fade = Math.exp(-dt * INK_FADE);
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
		for (let n = 0; n < pieces.length; n += 7) {
			const index = pieces[n + 4] ?? 0;
			const fx = pieces[n + 5] ?? 0;
			const fy = pieces[n + 6] ?? 0;
			const density = interpolate(dyeA, index, fx, fy) + interpolate(dyeB, index, fx, fy);
			if (density < THRESHOLD) continue;
			const t = Math.min(1, (density - THRESHOLD) / (1.2 - THRESHOLD));
			const shade = Math.min(SHADES - 1, Math.floor(t * SHADES));
			batches[shade]?.push(n);
		}
		// One stroke per shade instead of one per line piece.
		ctx.lineWidth = 1;
		for (let shade = 0; shade < SHADES; shade++) {
			const list = batches[shade];
			if (!list?.length) continue;
			ctx.strokeStyle = shades[shade] ?? "";
			ctx.beginPath();
			for (const n of list) {
				ctx.moveTo(pieces[n] ?? 0, pieces[n + 1] ?? 0);
				ctx.lineTo(pieces[n + 2] ?? 0, pieces[n + 3] ?? 0);
			}
			ctx.stroke();
			list.length = 0;
		}

		// Walk each tail back from its head so it fades along its length.
		ctx.lineWidth = TRACER_WIDTH;
		ctx.strokeStyle = TRACER_COLOR;
		const now = performance.now();
		for (const { trail, fadeStart, appearAt } of tracers) {
			if (now < appearAt) continue;
			const opacity =
				TRACER_OPACITY *
				(fadeStart === null ? 1 : Math.max(0, 1 - (now - fadeStart) / FADE_OUT_MS));
			if (opacity <= 0) continue;
			let along = 0;
			for (let i = trail.length - 1; i > 0 && along < TRAIL_LENGTH; i--) {
				const to = trail[i] as TrailPoint;
				const from = trail[i - 1] as TrailPoint;
				along += Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
				const alpha = opacity * (1 - Math.min(1, along / TRAIL_LENGTH));
				if (alpha <= 0) continue;
				ctx.globalAlpha = alpha;
				ctx.beginPath();
				ctx.moveTo(from.x, from.y);
				ctx.lineTo(to.x, to.y);
				ctx.stroke();
			}
		}
		ctx.globalAlpha = 1;
	}

	// Tracers stay inside the hero, a cell in from the sides and two from the top and bottom.
	function bounds() {
		return {
			minX: originX + CELL + 0.5,
			maxX: originX + Math.floor((width - originX - CELL) / CELL) * CELL + 0.5,
			minY: CELL * 2 + 0.5,
			maxY: Math.floor((height - CELL * 2) / CELL) * CELL + 0.5,
		};
	}

	const between = ([min, max]: readonly [number, number]) => min + Math.random() * (max - min);

	/** Place a tracer at a random intersection, away from the others so they spread out. */
	function place(tracer: Tracer, now: number) {
		const { minX, maxX, minY, maxY } = bounds();
		const cols = Math.max(0, Math.round((maxX - minX) / CELL));
		const rowCount = Math.max(0, Math.round((maxY - minY) / CELL));
		let head = { x: minX, y: minY };
		for (let attempt = 0; attempt < 12; attempt++) {
			head = {
				x: minX + Math.floor(Math.random() * (cols + 1)) * CELL,
				y: minY + Math.floor(Math.random() * (rowCount + 1)) * CELL,
			};
			const crowded = tracers.some(
				(other) =>
					other !== tracer &&
					Math.abs(other.head.x - head.x) + Math.abs(other.head.y - head.y) < CELL * 5,
			);
			if (!crowded) break;
		}
		tracer.head = head;
		tracer.dx = 0;
		tracer.dy = 0;
		tracer.next = null;
		tracer.runsLeft = Math.round(between(RUNS));
		tracer.fadeStart = null;
		tracer.trail = [{ ...head, t: now }];
	}

	function spawn(now: number): Tracer {
		const tracer: Tracer = {
			head: { x: 0, y: 0 },
			dx: 0,
			dy: 0,
			next: null,
			runsLeft: 0,
			// Stagger the first appearances.
			appearAt: now + Math.random() * 1800,
			fadeStart: null,
			trail: [],
		};
		place(tracer, now);
		return tracer;
	}

	/** Pick a new run of 1–3 cells, turning a quarter turn from the last one, within bounds. */
	function chooseRun(tracer: Tracer) {
		const { minX, maxX, minY, maxY } = bounds();
		const horizontal = [
			[1, 0],
			[-1, 0],
		];
		const vertical = [
			[0, 1],
			[0, -1],
		];
		const options =
			tracer.dx !== 0 ? vertical : tracer.dy !== 0 ? horizontal : [...horizontal, ...vertical];
		for (let attempt = 0; attempt < 8; attempt++) {
			const [dx = 0, dy = 0] = options[Math.floor(Math.random() * options.length)] ?? [];
			const cells = 1 + Math.floor(Math.random() * MAX_RUN_CELLS);
			const next = { x: tracer.head.x + dx * cells * CELL, y: tracer.head.y + dy * cells * CELL };
			if (next.x < minX || next.x > maxX || next.y < minY || next.y > maxY) continue;
			tracer.dx = dx;
			tracer.dy = dy;
			tracer.next = next;
			return;
		}
		// Boxed in: end this tracer early.
		tracer.runsLeft = 0;
	}

	/** Move each tracer through its runs, then fade it out and bring it back somewhere else. */
	function runTracers(dt: number, now: number) {
		while (tracers.length < TRACERS) tracers.push(spawn(now));
		for (const tracer of tracers) {
			if (now < tracer.appearAt) continue;
			if (tracer.fadeStart !== null) {
				if (now - tracer.fadeStart >= FADE_OUT_MS) {
					tracer.appearAt = now + between(RESPAWN_MS);
					place(tracer, tracer.appearAt);
				}
				continue;
			}
			if (!tracer.next) {
				if (tracer.runsLeft <= 0) {
					tracer.fadeStart = now;
					continue;
				}
				chooseRun(tracer);
				if (!tracer.next) continue;
			}
			const next = tracer.next;
			const distance = Math.abs(next.x - tracer.head.x) + Math.abs(next.y - tracer.head.y);
			const move = TRACER_SPEED * dt;
			if (distance <= move) {
				tracer.head = next;
				tracer.next = null;
				tracer.runsLeft--;
			} else {
				tracer.head = {
					x: tracer.head.x + tracer.dx * move,
					y: tracer.head.y + tracer.dy * move,
				};
			}
			// Leave ink so the grid shows around the line and fades behind it.
			tint(tracer.head.x, tracer.head.y, TRACER_INK_RADIUS, 0.5, TRACER_INK);
			lastInk = now;
			const { trail } = tracer;
			const last = trail[trail.length - 1];
			if (!last || last.x !== tracer.head.x || last.y !== tracer.head.y)
				trail.push({ ...tracer.head, t: now });
			// Drop tail points beyond the drawn length.
			let length = 0;
			for (let i = trail.length - 1; i > 0; i--) {
				const a = trail[i] as TrailPoint;
				const b = trail[i - 1] as TrailPoint;
				length += Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
				if (length > TRAIL_LENGTH) {
					trail.splice(0, i - 1);
					break;
				}
			}
		}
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
		// About as wide as Journl's brush.
		const radius = Math.max(36, Math.min(100, width * 0.08)) * (0.7 + energy * 0.5);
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
			const strength = (2.5 + energy * 7) / Math.sqrt(steps);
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
		// ~40fps is plenty here and halves the solver cost on 120Hz screens.
		if (last && now - last < 24) {
			frame = requestAnimationFrame(tick);
			return;
		}
		if (samples.length) {
			const box = canvas.getBoundingClientRect();
			for (const point of samples) follow(point, box, now);
			samples.length = 0;
		}
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.033;
		last = now;
		// The fluid only runs while there is ink; the tracers always run.
		if (now - lastInk <= FADE_DELAY_MS) advance(dt);
		else if (lastInk !== Number.NEGATIVE_INFINITY) clearInk();
		runTracers(dt, now);
		draw();
		frame = requestAnimationFrame(tick);
	}

	function clearInk() {
		lastInk = Number.NEGATIVE_INFINITY;
		previous = null;
		u.fill(0);
		v.fill(0);
		dyeA.fill(0);
		dyeB.fill(0);
	}

	function clear() {
		cancelAnimationFrame(frame);
		frame = 0;
		last = 0;
		samples.length = 0;
		tracers = [];
		clearInk();
		ctx.clearRect(0, 0, width, height);
	}

	function start() {
		if (!frame && canAnimate()) frame = requestAnimationFrame(tick);
	}

	function onPointerMove(event: PointerEvent) {
		if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
		if (!canAnimate() || coarse.matches) return;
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
		start();
	}
	const resetPointer = () => {
		previous = null;
		samples.length = 0;
	};
	const onVisibilityChange = () => {
		if (document.hidden) clear();
		else start();
	};
	const onPreferenceChange = () => {
		clear();
		start();
	};

	measure();
	const sizeObserver = new ResizeObserver(() => {
		if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
			clear();
			measure();
			start();
		}
	});
	sizeObserver.observe(canvas);
	const visibilityObserver = new IntersectionObserver(([entry]) => {
		visible = Boolean(entry?.isIntersecting);
		if (visible) start();
		else clear();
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
