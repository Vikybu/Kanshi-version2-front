export async function OFCreation(reference: string, machine: string, rawMaterial: string, rawMaterialQuantity: number, finalProduct: string, finalProductQuantity: number, startTime: Date) {
	const response = await fetch('/api/OF', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			reference,
                machine,
                rawMaterial,
                rawMaterialQuantity,
                finalProduct,
                finalProductQuantity,
                startTime
		})
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || `Erreur lors de la création de l'OF`);
	}

	return data;
}
