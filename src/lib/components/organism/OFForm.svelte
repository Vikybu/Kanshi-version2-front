<script lang="ts">
	import FormField from '../molecule/FormField.svelte';
	import Button from '../atom/Button/Button.svelte';
	import DropDownList from '../atom/DropDownList/DropDownList.svelte';
	import Input from '../atom/Input/Input.svelte';

	import { GetRawMaterialList } from '$lib/services/rawMaterialList';
	import { GetFinalProductList } from '$lib/services/finalProductList';
	import { GetMachineList } from '$lib/services/machineList';
	import { CalculateOF } from '$lib/services/ofCalculation';
	import { OFCreation } from '$lib/services/ofCreation';

	type Props = {
		user: {
			id: number;
		};
	};

	let { user }: Props = $props();

	type RawMaterial = {
		id: number;
		name: string;
	};

	type FinalProduct = {
		id: number;
		name: string;
		type: string;
		quantityOfProduct: number;
	};

	type Machine = {
		id: number;
		longName: string | null;
		shortName: string;
		pace: number;
	};

	let reference = $state('');
	let rawMaterialQuantity = $state('');
	let startDate = $state('');
	let endDate = $state('');

	// Date UTC originale renvoyée par le backend
	let calculatedEndDateIso = $state('');

	let finalProductQuantity = $state('');
	let calculationError = $state('');
	let creationError = $state('');
	let creationSuccess = $state('');
	let isSubmitting = $state(false);

	let rawMaterialList = $state<RawMaterial[]>([]);
	let selectedRawMaterial = $state<RawMaterial | null>(null);

	let finalProductList = $state<FinalProduct[]>([]);
	let selectedFinalProduct = $state<FinalProduct | null>(null);

	let machineList = $state<Machine[]>([]);
	let selectedMachine = $state<Machine | null>(null);

	// Convertit une date UTC en date locale pour datetime-local
	function toDateTimeLocal(isoDate: string): string {
		const date = new Date(isoDate);
		const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

		return localDate.toISOString().slice(0, 16);
	}

	// Récupération des matières premières
	$effect(() => {
		GetRawMaterialList()
			.then((data) => (rawMaterialList = data))
			.catch((error) => console.error(error));
	});

	// Récupération des produits finis
	$effect(() => {
		GetFinalProductList()
			.then((data) => (finalProductList = data))
			.catch((error) => console.error(error));
	});

	// Récupération des machines
	$effect(() => {
		GetMachineList()
			.then((data) => (machineList = data))
			.catch((error) => console.error(error));
	});

	// Calcul automatique de la quantité et de la date de fin
	$effect(() => {
		const currentStartDate = startDate;
		const currentRawMaterialQuantity = Number(rawMaterialQuantity);
		const currentMachine = selectedMachine;
		const currentProduct = selectedFinalProduct;

		if (
			!currentStartDate ||
			!rawMaterialQuantity ||
			!Number.isFinite(currentRawMaterialQuantity) ||
			currentRawMaterialQuantity <= 0 ||
			!currentMachine ||
			!currentProduct
		) {
			endDate = '';
			calculatedEndDateIso = '';
			finalProductQuantity = '';
			calculationError = '';
			return;
		}

		if (currentMachine.pace <= 0 || currentProduct.quantityOfProduct <= 0) {
			endDate = '';
			calculatedEndDateIso = '';
			finalProductQuantity = '';

			calculationError =
				'La cadence machine et le poids par barquette doivent être supérieurs à zéro.';

			return;
		}

		let cancelled = false;

		calculationError = '';

		// Appel du calculateur backend
		CalculateOF({
			startDate: new Date(currentStartDate).toISOString(),
			rawMaterialQuantity: currentRawMaterialQuantity,
			machinePace: currentMachine.pace,
			quantityOfProduct: currentProduct.quantityOfProduct
		})
			.then((result) => {
				if (cancelled) return;

				// On conserve la date UTC originale
				calculatedEndDateIso = result.endDate;

				// On convertit uniquement pour l'affichage
				endDate = toDateTimeLocal(result.endDate);

				finalProductQuantity = String(result.finalProductQuantity);

				console.log('Résultat du calcul OF :', {
					endDateUTC: calculatedEndDateIso,
					endDateAffichee: endDate,
					finalProductQuantity
				});
			})
			.catch((error: unknown) => {
				if (cancelled) return;

				endDate = '';
				calculatedEndDateIso = '';
				finalProductQuantity = '';

				calculationError =
					error instanceof Error ? error.message : 'Erreur pendant le calcul.';

				console.error('Erreur de calcul :', error);
			});

		return () => {
			cancelled = true;
		};
	});

	// Création de l'OF
	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();

		creationError = '';
		creationSuccess = '';

		if (
			!reference.trim() ||
			!selectedRawMaterial ||
			!selectedFinalProduct ||
			!selectedMachine ||
			!startDate ||
			!endDate ||
			!calculatedEndDateIso ||
			!finalProductQuantity ||
			!rawMaterialQuantity
		) {
			creationError =
				'Veuillez compléter tous les champs et attendre la fin du calcul.';
			return;
		}

		if (isSubmitting) return;

		isSubmitting = true;

		try {
			const result = await OFCreation(
				reference,
				selectedMachine,
				selectedRawMaterial,
				Number(rawMaterialQuantity),
				selectedFinalProduct,
				Number(finalProductQuantity),

				// Date de début convertie en UTC
				new Date(startDate).toISOString(),

				// Date de fin UTC originale du calculateur
				calculatedEndDateIso,

				user.id
			);

			console.log('OF créé avec succès :', result);

			// Message de confirmation
			creationSuccess = "L'ordre de fabrication a bien été créé !";

			// Réinitialisation du formulaire
			reference = '';
			rawMaterialQuantity = '';
			startDate = '';
			endDate = '';
			calculatedEndDateIso = '';
			finalProductQuantity = '';

			selectedMachine = null;
			selectedRawMaterial = null;
			selectedFinalProduct = null;
		} catch (error) {
			creationError =
				error instanceof Error
					? error.message
					: "Erreur lors de la création de l'OF.";

			console.error('Erreur de création :', error);
		} finally {
			isSubmitting = false;
		}
	}
</script>

<div class="global-form-of-page">
	<form onsubmit={handleSubmit}>
		<p>Créer un nouvel ordre de fabrication</p>

		<div class="organisation-form">
			<div class="of-form">
				<FormField
					label="Numéro de l'OF"
					name="reference"
					bind:value={reference}
					required
				/>

				<FormField
					label="Date de début"
					name="startDate"
					type="datetime-local"
					bind:value={startDate}
					required
				/>

				<DropDownList
					items={rawMaterialList}
					bind:value={selectedRawMaterial}
					labelKey="name"
					valueKey="id"
					label="Matière première"
					name="rawMaterial"
					placeholder="Sélectionner..."
					variant="form"
					required
				/>

				<FormField
					label="Quantité mat. première"
					name="rawMaterialQuantity"
					bind:value={rawMaterialQuantity}
					required
				/>
			</div>

			<div class="of-form">
				<DropDownList
					items={machineList}
					bind:value={selectedMachine}
					labelKey="shortName"
					valueKey="id"
					displayValue={(machine) => machine.longName || machine.shortName}
					label="Machine"
					name="machine"
					placeholder="Sélectionner une machine"
					variant="form"
				/>

				<Input
					label="Date de fin (calcul)"
					name="endDate"
					type="datetime-local"
					bind:value={endDate}
					disabled={true}
					variant="form"
				/>

				<DropDownList
					items={finalProductList}
					bind:value={selectedFinalProduct}
					labelKey="name"
					valueKey="id"
					label="Produit final"
					name="finalProduct"
					placeholder="Sélectionner..."
					variant="form"
					required
				/>

				<Input
					label="Quantité de produits finis"
					name="finalProductQuantity"
					bind:value={finalProductQuantity}
					disabled={true}
					variant="form"
				/>

				<Button
					type="submit"
					text={isSubmitting ? 'Création...' : 'Créer'}
					disabled={isSubmitting}
				/>
			</div>
		</div>

		{#if calculationError}
			<p class="error-message">{calculationError}</p>
		{/if}

		{#if creationError}
			<p class="error-message">{creationError}</p>
		{/if}

		{#if creationSuccess}
			<p class="success-message" role="status">
				{creationSuccess}
			</p>
		{/if}
	</form>
</div>

<style>
	.global-form-of-page {
		width: 100%;
		min-width: 0;
		box-sizing: border-box;
	}

	.global-form-of-page form {
		width: 100%;
	}

	.global-form-of-page form > p {
		font-family: var(--font-primary);
		font-size: var(--m);
		color: var(--text-primary);
		margin-bottom: 20px;
	}

	.organisation-form {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		gap: 30px;
		width: 100%;
		padding: 25px;
		box-sizing: border-box;
		background: var(--bg-secondary);
		border: 1px solid var(--border);
		border-radius: 20px;
	}

	.of-form {
		display: flex;
		flex-direction: column;
		gap: 25px;
		flex: 1;
		min-width: 0;
	}

	.error-message {
		margin-top: 15px;
		color: #dc2626;
		font-family: var(--font-primary);
		font-size: var(--s);
	}

	.success-message {
		margin-top: 15px;
		padding: 12px 16px;
		color: black;
		background-color: #166534;
		border: 1px solid #86efac;
		border-radius: 8px;
		font-family: var(--font-primary);
		font-size: var(--s);
	}
</style>
