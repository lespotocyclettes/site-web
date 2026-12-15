import { afterEach, expect, it, vi } from "vitest";
import { suggestAccounts } from "./suggestAccounts.ts";

const BANK = { id: "545", label: "512A — Compte courant" };
const SAVINGS = { id: "546", label: "512B — Livret" };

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

it("nomme chaque puce par son alias, sinon par son nom Paheko, et la toucher choisit le compte", () => {
	const selectAccount = vi.fn();
	const accountButton = addAccountButton();

	suggestAccounts(accountButton, selectAccount)([BANK, SAVINGS]);
	const chips = [
		...document.querySelectorAll(".poto-account-suggestions button"),
	];
	const names = chips.map((chip) => chip.textContent);
	chips[1]?.dispatchEvent(new MouseEvent("click"));

	expect(names).toEqual(["CB", "Livret"]);
	expect(selectAccount).toHaveBeenCalledWith(SAVINGS);
});
