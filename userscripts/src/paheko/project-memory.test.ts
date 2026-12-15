import { afterEach, expect, it } from "vitest";
import { rememberProject } from "./project-memory.ts";

afterEach(() => {
	document.body.innerHTML = "";
	localStorage.clear();
});

function addProjectSelect() {
	const form = document.createElement("form");
	form.innerHTML = `
		<select name="id_project">
			<option value="">— Aucun —</option>
			<option value="1">CDV — Cité du Vélo</option>
			<option value="2">RDP — Rue du Puits</option>
		</select>`;
	document.body.append(form);
	const select = form.querySelector("select");
	if (!select) throw new Error("select du projet manquant");
	return { form, select };
}

it("repropose sur le formulaire suivant le projet enregistré", () => {
	const first = addProjectSelect();
	rememberProject(first.select);
	first.select.value = "2";
	first.form.dispatchEvent(new Event("submit"));
	document.body.innerHTML = "";

	const next = addProjectSelect();
	rememberProject(next.select);

	expect(next.select.value).toBe("2");
});
