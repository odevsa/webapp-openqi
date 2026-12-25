import { createNormalCurve, curveMarks } from '#lib/domain/scoring/normal-curve.ts';

export interface ResultCardContent {
	appName: string;
	/** Address of the logo, served with the app. */
	logo: string;
	title: string;
	/** The score, already with its limit, such as "145 or more". */
	score: string;
	sentence: string;
	intervalText: string;
	disclaimer: string;
	/** Domain of the site, written in the corner. */
	domain: string;
	/** Highlighted notice, such as the one of the fictitious questions. */
	warning?: string;
	iq: number;
	interval: { lower: number; upper: number };
	/** Text with the same information as the curve. */
	curveDescription: string;
}

export const cardSize = 1080;

const left = 96;
const right = cardSize - left;
const center = cardSize / 2;
const contentWidth = right - left;

const curveTop = 590;
const curveArea = { width: contentWidth, margin: 28, top: 16, baseline: 216 };
const curve = createNormalCurve(curveArea);

interface TextStyle {
	y: number;
	size: number;
	color: string;
	weight?: number;
	font?: 'sans' | 'mono';
	align?: 'left' | 'center' | 'right';
	x?: number;
	maxWidth?: number;
}

/** Waits for what the drawing needs. The fonts of the system replace the ones that fail. */
export async function loadCardAssets(
	canvas: HTMLCanvasElement,
	{ logo }: ResultCardContent
): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = logo;
	const style = getComputedStyle(canvas);
	const fonts = ['--font-sans', '--font-mono'].map((name) =>
		document.fonts.load(`600 40px ${style.getPropertyValue(name)}`)
	);
	await Promise.allSettled(fonts);
	await image.decode();
	return image;
}

/** Draws the card with the tokens of the current theme. */
export function drawResultCard(
	canvas: HTMLCanvasElement,
	logo: HTMLImageElement,
	content: ResultCardContent
): void {
	const context = canvas.getContext('2d');
	if (!context) throw new Error('The browser does not offer a canvas');
	const style = getComputedStyle(canvas);
	const token = (name: string) => style.getPropertyValue(`--${name}`).trim();

	/** Writes a line, smaller when it would not fit. */
	function write(text: string, options: TextStyle) {
		const { y, size, color, weight = 400, font = 'sans', align = 'center' } = options;
		const { x = center, maxWidth = contentWidth } = options;
		const fontOf = (pixels: number) => `${weight} ${pixels}px ${token(`font-${font}`)}`;
		context!.font = fontOf(size);
		const { width } = context!.measureText(text);
		if (width > maxWidth) context!.font = fontOf(Math.floor((size * maxWidth) / width));
		context!.textAlign = align;
		context!.fillStyle = token(color);
		context!.fillText(text, x, y);
	}

	function line(path: string, color: string, width: number) {
		context!.strokeStyle = token(color);
		context!.lineWidth = width;
		context!.stroke(new Path2D(path));
	}

	function frame(inset: number, radius: number, color: string, width: number) {
		context!.beginPath();
		context!.roundRect(inset, inset, cardSize - 2 * inset, cardSize - 2 * inset, radius);
		context!.strokeStyle = token(color);
		context!.lineWidth = width;
		context!.stroke();
	}

	context.fillStyle = token('surface');
	context.fillRect(0, 0, cardSize, cardSize);
	frame(32, 28, 'primary', 4);
	frame(46, 18, 'border', 2);

	context.drawImage(logo, left, 84, 72, 72);
	write(content.appName, {
		x: left + 92,
		y: 134,
		size: 42,
		weight: 600,
		color: 'foreground',
		align: 'left',
		maxWidth: contentWidth - 92
	});
	// The graduated scale of the app, with a longer mark every ten.
	for (let mark = 0; mark <= 100; mark++) {
		const x = left + (mark * contentWidth) / 100;
		const isLong = mark % 10 === 0;
		line(`M${x} 180v${isLong ? 18 : 9}`, isLong ? 'control' : 'border', 2);
	}

	if (content.warning) {
		context.fillStyle = token('warning');
		context.beginPath();
		context.roundRect(left, 216, contentWidth, 56, 10);
		context.fill();
		write(content.warning, {
			y: 254,
			size: 30,
			weight: 600,
			color: 'background',
			maxWidth: contentWidth - 40
		});
	}

	write(content.title, { y: 326, size: 40, weight: 500, color: 'muted' });
	write(content.score, { y: 488, size: 180, weight: 600, font: 'mono', color: 'foreground' });
	write(content.sentence, { y: 556, size: 38, color: 'foreground' });

	const { baseline, top, margin, width } = curveArea;
	const { iq, interval } = content;
	context.save();
	context.translate(left, curveTop);
	context.fillStyle = token('highlight');
	const intervalStart = curve.xOf(interval.lower);
	context.fillRect(intervalStart, 0, curve.xOf(interval.upper) - intervalStart, baseline);
	context.fillStyle = token('primary');
	context.globalAlpha = 0.25;
	context.fill(new Path2D(curve.areaUpTo(iq)));
	context.globalAlpha = 1;
	line(curve.line, 'foreground', 4);
	line(`M${margin} ${baseline}H${width - margin}`, 'control', 2);
	for (const mark of curveMarks) {
		const x = curve.xOf(mark);
		line(`M${x} ${baseline}v10`, 'control', 2);
		write(String(mark), { x, y: baseline + 42, size: 26, font: 'mono', color: 'muted' });
	}
	line(`M${curve.xOf(iq)} ${top - 16}V${baseline}`, 'primary', 6);
	context.restore();

	write(content.intervalText, { y: 906, size: 34, weight: 600, color: 'foreground' });
	write(content.disclaimer, { y: 952, size: 28, color: 'muted' });
	write(content.domain, {
		x: right,
		y: 1008,
		size: 24,
		font: 'mono',
		color: 'muted',
		align: 'right'
	});
}
