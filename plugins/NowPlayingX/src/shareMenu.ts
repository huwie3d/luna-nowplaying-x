// TIDAL builds the Share submenu only once it's hovered. Its "Embed" entry is how we recognise it (same word in French and English)
export const addToShareMenu = (label: string, onClick: () => void) => {
	const embed = [...document.querySelectorAll<HTMLElement>("button, [role='menuitem']")].find((el) => /\bembed\b/i.test(el.textContent ?? ""));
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
