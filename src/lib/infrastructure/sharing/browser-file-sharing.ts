export type SharingOutcome = 'shared' | 'cancelled' | 'failed';

/** Time for the browser to start the download before its address stops working. */
const downloadStartTime = 60_000;

/** Some browsers share only text, or nothing at all. */
export const canShareFile = (file: File): boolean =>
	'canShare' in navigator && navigator.canShare({ files: [file] });

/** Opens the sharing window of the device. Call it right after a click, or the browser refuses. */
export async function shareFile(file: File): Promise<SharingOutcome> {
	try {
		await navigator.share({ files: [file] });
		return 'shared';
	} catch (error) {
		return error instanceof DOMException && error.name === 'AbortError' ? 'cancelled' : 'failed';
	}
}

export function downloadFile(file: File): void {
	const url = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = url;
	link.download = file.name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), downloadStartTime);
}
