/**
 * Une mémoire de résultats rangés par clé, le temps de la page. `cached(clé, calcul)` ne lance
 * le calcul qu'à la première demande de cette clé, puis renvoie le même résultat. Une promesse
 * se garde aussi : deux demandes rapprochées ne lancent qu'une seule requête.
 */
export function createCache<K, V>(): (key: K, compute: () => V) => V {
	// La valeur est emballée : un calcul qui renvoie `undefined` est gardé lui aussi.
	const entriesByKey = new Map<K, { value: V }>();

	return function cached(key, compute) {
		const entry = entriesByKey.get(key) ?? { value: compute() };
		entriesByKey.set(key, entry);
		return entry.value;
	};
}
