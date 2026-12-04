import { expect, it } from "vitest";
import { takeLatest } from "./takeLatest.ts";

it("écarte la réponse d'une demande dépassée, même arrivée en dernier", async () => {
	let answerSlowRequest = (_price: number) => {};
	const shown: number[] = [];

	const showPrice = takeLatest(
		(bike: string) => {
			if (bike !== "vtt") return Promise.resolve(80);
			return new Promise<number>((resolve) => {
				answerSlowRequest = resolve;
			});
		},
		(price) => shown.push(price),
	);

	const slow = showPrice("vtt");
	await showPrice("pliant");
	answerSlowRequest(120);
	await slow;

	expect(shown).toEqual([80]);
});
