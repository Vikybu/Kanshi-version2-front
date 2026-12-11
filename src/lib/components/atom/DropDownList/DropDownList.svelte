<script lang="ts" generics="T">
	import { ChevronDown } from '@lucide/svelte';

	type Props = {
		items: T[];
		value: T | null;
		labelKey: keyof T;
		valueKey: keyof T;
		displayValue?: (item: T) => string;
		placeholder?: string;
		label?: string;
		name?: string;
		required?: boolean;
		variant?: 'login' | 'form';
	};

	let {
		items,
		value = $bindable(),
		labelKey,
		valueKey,
		displayValue,
		placeholder = 'Sélectionner...',
		label = '',
		name = '',
		required = false,
		variant = 'form'
	}: Props = $props();

	let isOpen = $state(false);

	function selectItem(item: T) {
		value = item;
		isOpen = false;
	}

	function getDisplayValue(item: T): string {
		return displayValue ? displayValue(item) : String(item[labelKey] ?? '');
	}
</script>

<div class="select-group">
	{#if label}
		<label class="label label--{variant}" for={name}>
			{label}
		</label>
	{/if}

	<div class="select" class:active={isOpen}>
		<button
			id={name}
			type="button"
			class="select-trigger select-trigger--{variant}"
			class:open={isOpen}
			aria-expanded={isOpen}
			aria-required={required}
			onclick={() => (isOpen = !isOpen)}
		>
			<span class:selected={value !== null}>
				{value ? getDisplayValue(value) : placeholder}
			</span>

			<span class="arrow" class:rotated={isOpen}>
				<ChevronDown size={16} />
			</span>
		</button>

		{#if isOpen}
			<ul class="select-list">
				{#each items as item (item[valueKey])}
					<li>
						<button type="button" class="select-option" onclick={() => selectItem(item)}>
							{getDisplayValue(item)}
						</button>
					</li>
				{/each}

				{#if items.length === 0}
					<li class="empty">Rien de disponible</li>
				{/if}
			</ul>
		{/if}
	</div>
</div>

<style>
	/* Conteneur */
	.select-group {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		width: 100%;
	}

	.select {
		position: relative;
		width: 250px;
		z-index: 1;
	}

	.select.active {
		z-index: 1000;
	}

	/* Bouton principal */
	.select-trigger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		width: 100%;
		box-sizing: border-box;
		font-family: var(--font-primary);
		text-align: left;
		outline: none;
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	/* Variante LOGIN */
	.select-trigger--login {
		min-height: 40px;
		padding: 8px 12px;
		font-size: var(--m);
		color: var(--text-primary);
		background: var(--bg-primary);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
	}

	/* Variante FORM */
	.select-trigger--form {
		height: 30px;
		padding: 8px 14px;
		font-size: var(--s);
		color: var(--text-secondary);
		background: var(--bg-primary);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	.select-trigger > span:first-child {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.select-trigger:focus,
	.select-trigger.open {
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
	}

	/* Flèche */
	.arrow {
		display: flex;
		align-items: center;
		flex-shrink: 0;
		transition: transform 0.2s ease;
	}

	.arrow.rotated {
		transform: rotate(180deg);
	}

	/* Liste déroulante */
	.select-list {
		position: absolute;
		top: calc(100% + 5px);
		left: 0;
		z-index: 1001;
		width: 100%;
		max-height: 200px;
		overflow-y: auto;
		margin: 0;
		padding: 5px;
		list-style: none;
		background-color: var(--bg-secondary);
		border: 1px solid var(--border);
		border-radius: 6px;
		box-shadow: var(--shadow-md);
		box-sizing: border-box;
	}

	/* Options */
	.select-option {
		display: block;
		width: 100%;
		padding: 9px 10px;
		border: none;
		border-radius: 4px;
		background-color: var(--bg-secondary);
		color: var(--color-primary);
		font-family: var(--font-primary);
		font-size: var(--s);
		font-weight: 500;
		text-align: left;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}

	.select-option:hover {
		background-color: var(--bg-primary);
		color: var(--color-danger);
	}

	/* Liste vide */
	.empty {
		padding: 9px 10px;
		color: var(--color-primary);
		font-size: var(--s);
	}

	/* Labels */
	.label {
		font-family: var(--font-primary);
		font-size: var(--m);
		font-weight: 500;
		color: var(--text-primary);
	}

	.label--login {
		color: var(--text-primary);
	}

	.label--form {
		color: var(--text-primary);
		font-size: var(--s);
		font-weight: 400;
	}
</style>
