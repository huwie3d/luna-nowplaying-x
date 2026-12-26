import { Tracer, type LunaUnload } from "@luna/core";
import { ContextMenu, MediaItems, redux, type MediaItem } from "@luna/lib";

import { open } from "./share.native";
import { addToShareMenu, shareLabel } from "./shareMenu";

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

// Watches for the Share submenu while a track or video menu is open
let observer: MutationObserver | undefined;
const stopWatching = () => observer?.disconnect();
unloads.add(() => {
	stopWatching();
	document.querySelectorAll("[data-nowplaying-x]").forEach((el) => el.remove());
});

ContextMenu.onMediaItem(unloads, async ({ mediaCollection, contextMenu }) => {
	stopWatching();
	// Only for a single track or video, not albums, playlists or multiple selections
	if (!(mediaCollection instanceof MediaItems) || (await mediaCollection.count()) !== 1) return;
	for await (const item of await mediaCollection.mediaItems()) {
		// Read on every menu, so a language change applies right away
		const { bundles, currentBundleName } = redux.store.getState().locale;
		const add = () => {
			if (!contextMenu.isConnected) return stopWatching();
			addToShareMenu(shareLabel(currentBundleName), () => share(item).catch(trace.msg.err.withContext("share")), bundles[currentBundleName]?.i18n);
		};
		observer = new MutationObserver(add);
		observer.observe(document.body, { childList: true, subtree: true });
		add();
		break;
	}
});
