import { fail } from "./fail.ts";

export function getElement<T extends Element = Element>(selector: string): T {
	return document.querySelector<T>(selector) ?? fail(`${selector} introuvable`);
}
