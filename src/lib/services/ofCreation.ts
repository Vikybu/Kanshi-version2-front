export async function OFCreation(
	reference: string,
	machine: { id: number },
	rawMaterial: { id: number },
	rawMaterialQuantity: number,
	finalProduct: { id: number },
	finalProductQuantity: number,
	startTime: string,
	endTime: string,
	usersId: number
) {
	const response = await fetch('/api/ProductionOrder', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			productionOrderNumber: reference,
			machineId: machine.id,
			usersId: usersId,
			finalProductId: finalProduct.id,
			rawMaterialId: rawMaterial.id,
			rawMaterialQuantity: Number(rawMaterialQuantity),
			finalProductQuantity: Number(finalProductQuantity),
			startTime,
			endTime
		})
	});

	const data = await response.json();

	console.log('Réponse API création OF :', response.status, data);

	if (!response.ok) {
		throw new Error(data.message || "Erreur lors de la création de l'OF");
	}

	return data;
}
