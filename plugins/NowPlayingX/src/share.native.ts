import { shell } from "electron";

export const open = (url: string) => {
	if (!url.startsWith("https://x.com/intent/tweet?")) throw new Error("Only X share links can be opened");
	return shell.openExternal(url);
};
