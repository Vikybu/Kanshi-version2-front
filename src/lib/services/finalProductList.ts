export async function GetFinalProductList() {
	const response = await fetch('/api/FinalProduct', {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json'
		}
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || `Erreur lors de la récupération des produits finaux`);
	}

	return data;
}
