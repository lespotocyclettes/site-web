import { defineUserScript } from "../lib/runUserScripts.ts";

/*
 * Adapte l'administration de Paheko au terrain : des cibles de 48 px au moins pour le doigt,
 * des champs pleine largeur, moins de retraits qui gênent la lecture sur un petit écran.
 */
export default defineUserScript({
	name: "paheko-styles",
	// L'administration seulement : le site public de l'association est servi au même endroit.
	match: (url) =>
		url.hostname.endsWith(".paheko.cloud") &&
		url.pathname.startsWith("/admin/"),
	styles: `
	fieldset dl dd {
		/* Retire le retrait des champs, qui gêne la lecture. */
		padding-left: 0;
	}

	button:first-child {
		/* Retire la marge à gauche du premier bouton d'une rangée, qui la décale pour rien. */
		margin-left: 0;
	}

	fieldset legend {
		text-transform: uppercase;
		font-weight: 400;
	}

	fieldset dt {
		margin-top: 1rem;
	}

	/* Les cases à cocher et les boutons radio gardent la taille que leur donne le navigateur. */
	input:not([type="checkbox"]):not([type="radio"]),
	textarea,
	button {
		box-sizing: border-box;
		min-height: 48px;
		min-width: 48px;
	}

	input[type=number], input[type=email], input[type=url], input[type=month],
	input[type=password], input[type=range], input[type=search], input[type=tel],
	textarea, select, .input-list, .file-selector,
	input[type=text]:not([data-input]):not([size]) {
		width: 100%;
		max-width: 100%;
	}

	p.submit {
		margin-inline: 0;
	}
	`,
});
