export type OFCalculationRequest = {
	startDate: string;
	rawMaterialQuantity: number;
	machinePace: number;
	quantityOfProduct: number;
};

export type OFCalculationResponse = {
	endDate: string;
	finalProductQuantity: number;
};

export async function CalculateOF(request: OFCalculationRequest): Promise<OFCalculationResponse> {
	const response = await fetch('/api/ProductionOrder/calculate', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(request)
	});

	const result = await response.json();

	if (!response.ok) {
		throw new Error(result.message || 'Erreur lors du calcul de l’OF.');
	}

	return result;
}
