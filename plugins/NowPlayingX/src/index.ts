import { Tracer, type LunaUnload } from "@luna/core";
import { ContextMenu, MediaItems, type MediaItem } from "@luna/lib";

import { open } from "./share.native";

export const { trace } = Tracer("[NowPlayingX]");
export const unloads = new Set<LunaUnload>();

// Edit this line to change the post
const format = (artist: string, title: string, url: string) => `#NowPlaying ${artist} "${title}" on @TIDAL\n${url}`;

const share = async (item: MediaItem) => {
	const artists = await Promise.all(await item.artists());
	const names = artists.flatMap((artist) => (artist?.name ? [artist.name] : [])).join(", ");
	const url = `https://tidal.com/browse/${item.contentType}/${item.id}`;
	const post = format(names, (await item.title()) ?? "", url);
	await open(`https://x.com/intent/tweet?text=${encodeURIComponent(post)}`);
};

const button = ContextMenu.addButton(unloads);
button.text = document.documentElement.lang.startsWith("fr") || navigator.language.startsWith("fr") ? "Partager sur X" : "Share on X";

ContextMenu.onMediaItem(unloads, async ({ mediaCollection, contextMenu }) => {
	// Only for a single track or video, not albums, playlists or multiple selections
	if (!(mediaCollection instanceof MediaItems) || (await mediaCollection.count()) !== 1) return button.hide();
	for await (const item of await mediaCollection.mediaItems()) {
		button.onClick(() => share(item).catch(trace.msg.err.withContext("share")));
		await button.show(contextMenu);
		break;
	}
});
