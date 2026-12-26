// The button label in TIDAL's languages, English otherwise
const labels: Record<string, string> = {
	en: "Share on X",
	fr: "Partager sur X",
	de: "Auf X teilen",
	es: "Compartir en X",
	pt: "Compartilhar no X",
	it: "Condividi su X",
	nl: "Delen op X",
	da: "Del på X",
	sv: "Dela på X",
	nb: "Del på X",
	no: "Del på X",
	fi: "Jaa X:ssä",
	pl: "Udostępnij na X",
	tr: "X'te paylaş",
	ru: "Поделиться в X",
	ja: "Xでシェア",
	ko: "X에 공유",
	zh: "分享到 X",
	ar: "المشاركة على X",
};

// bundleName is TIDAL's language setting, such as "fr-fr"
export const shareLabel = (bundleName: string) => labels[bundleName.split(/[-_]/)[0].toLowerCase()] ?? labels.en;

// TIDAL builds the Share submenu only once it's hovered. Its "Embed" entry is how we recognise it.
// i18n holds TIDAL's translations, so the entry is found in any language
export const addToShareMenu = (label: string, onClick: () => void, i18n: Record<string, string> = {}) => {
	const embedTexts = new Set(Object.entries(i18n).flatMap(([key, value]) => (/embed/i.test(key) ? [value.trim()] : [])));
	const embed = [...document.querySelectorAll<HTMLElement>("button, [role='menuitem']")].find((el) => {
		const text = el.textContent?.trim() ?? "";
		return embedTexts.has(text) || /\bembed\b/i.test(text);
	});
	if (!embed) return;

	// Climb to the row that sits next to the other entries of the submenu
	let row: HTMLElement = embed;
	while (row.parentElement && row.parentElement.childElementCount === 1) row = row.parentElement;
	const list = row.parentElement;
	if (!list || list.querySelector("[data-nowplaying-x]")) return;

	// Copy the "Copy link" row above, so the new entry gets the same style and a link icon
	const entry = (row.previousElementSibling ?? row).cloneNode(true) as HTMLElement;
	entry.setAttribute("data-nowplaying-x", "");
	for (const el of [entry, ...entry.querySelectorAll("*")]) el.removeAttribute("data-test");

	const texts = document.createTreeWalker(entry, 4 /* NodeFilter.SHOW_TEXT */);
	let text: Node | null = null;
	while (texts.nextNode()) if (texts.currentNode.textContent?.trim()) text = texts.currentNode;
	if (!text) return;
	text.textContent = label;

	entry.addEventListener("click", (ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		onClick();
	});
	row.before(entry);
};
