import { shell } from "electron";

declare const luna: { sendToRender: (channel: string, ...args: unknown[]) => void };

// Kept as the raw property descriptor, so unhooking puts back TIDAL's own function
let saved: PropertyDescriptor | undefined;

const isXShare = (url: string) => {
	try {
		const { hostname, pathname } = new URL(url);
		return /^(www\.|mobile\.)?(x|twitter)\.com$/.test(hostname) && /^\/(intent\/(tweet|post)|share)\/?$/.test(pathname);
	} catch {
		return false;
	}
};

export const unhook = () => {
	if (saved) Object.defineProperty(shell, "openExternal", saved);
	saved = undefined;
};

export const hook = () => {
	unhook();
	saved = Object.getOwnPropertyDescriptor(shell, "openExternal");
	if (!saved) throw new Error("shell.openExternal not found");
	const original = saved.value;
	Object.defineProperty(shell, "openExternal", {
		...saved,
		value: (url: string, options?: Electron.OpenExternalOptions) => {
			if (!isXShare(url)) return original.call(shell, url, options);
			// The page has the track details, it rewrites the text and calls open()
			luna.sendToRender("NowPlayingX.share", url);
			return Promise.resolve();
		},
	});
};

// Opens without going through the hook again
export const open = (url: string) => {
	if (!isXShare(url)) throw new Error("Only X share links can be opened");
	return saved ? saved.value.call(shell, url) : shell.openExternal(url);
};
