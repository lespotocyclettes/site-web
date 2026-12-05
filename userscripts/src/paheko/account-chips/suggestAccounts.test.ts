import { afterEach, expect, it, vi } from "vitest";
import { suggestAccounts } from "./suggestAccounts.ts";

const CASH = { id: "250", label: "530 — Caisse" };
const CHECKS = { id: "243", label: "5112 — Chèques à encaisser" };

afterEach(() => {
	document.body.innerHTML = "";
});

function addAccountButton() {
	const container = document.createElement("span");
	const button = document.createElement("button");
	container.append(button);
	document.body.append(container);
	return button;
}

it("nomme chaque puce sans son numéro, et la toucher choisit le compte", () => {
	const selectAccount = vi.fn();
	const accountButton = addAccountButton();

	suggestAccounts(accountButton, selectAccount)([CASH, CHECKS]);
	const chips = [
		...document.querySelectorAll(".poto-account-suggestions button"),
	];
	const names = chips.map((chip) => chip.textContent);
	chips[1]?.dispatchEvent(new MouseEvent("click"));

	expect(names).toEqual(["Caisse", "Chèques à encaisser"]);
	expect(selectAccount).toHaveBeenCalledWith(CHECKS);
});
