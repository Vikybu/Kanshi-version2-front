export async function GetMachineList() {
	const response = await fetch('/api/Machine', {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json'
		}
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || `Erreur lors de la récupération des machines`);
	}

	return data;
}
