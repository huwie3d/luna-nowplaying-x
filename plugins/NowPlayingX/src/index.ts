import { Tracer, type LunaUnload } from "@luna/core";
import { ipcRenderer, MediaItem } from "@luna/lib";

import { hook, open, unhook } from "./share.native";

export const { trace } = Tracer("[NowPlayingX]");
export const unloads = new Set<LunaUnload>();

// Edit this line to change the post
const format = (artist: string, title: string, url: string) => `#NowPlaying ${artist} "${title}" on @TIDAL\n${url}`;

const rewrite = async (shareUrl: string) => {
	const share = new URL(shareUrl);
	const text = `${share.searchParams.get("url") ?? ""} ${share.searchParams.get("text") ?? ""}`;
	const link = text.match(/https?:\/\/(?:[\w-]+\.)?tidal\.com\/(?:browse\/)?(?:album\/\d+\/)?(track|video)\/(\d+)\S*/);
	// Albums, playlists and artists keep TIDAL's own text
	if (!link) return shareUrl;

	const [url, type, id] = link;
	const item = await MediaItem.fromId(id, type as "track" | "video");
	if (!item) return shareUrl;

	const artists = await Promise.all(await item.artists());
	const names = artists.flatMap((artist) => (artist?.name ? [artist.name] : [])).join(", ");
	if (!names) return shareUrl;

	const post = format(names, await item.title(), url);
	return `https://x.com/intent/tweet?text=${encodeURIComponent(post)}`;
};

const share = async (shareUrl: string) => {
	const url = await rewrite(shareUrl).catch((err) => {
		trace.err.withContext("rewrite")(err);
		return shareUrl;
	});
	await open(url).catch(trace.msg.err.withContext("open"));
};

ipcRenderer.on(unloads, "NowPlayingX.share", share);
await hook();
unloads.add(unhook);
