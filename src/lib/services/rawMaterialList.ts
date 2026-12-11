export async function GetRawMaterialList() {
	const response = await fetch('/api/RawMaterial', {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json'
		}
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || `Erreur lors de la récupération des matières premières`);
	}

	return data;
}
