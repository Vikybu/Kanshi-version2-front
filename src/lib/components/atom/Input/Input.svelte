<script lang="ts">
	type Props = {
		value?: string;
		label?: string;
		placeholder?: string;
		type?: string;
		name?: string;
		required?: boolean;
		variant?: 'login' | 'form';
		disabled?: boolean;
		onfocus?: (event: FocusEvent) => void;
	};

	let {
		value = $bindable(''),
		onfocus,
		label,
		placeholder,
		type = 'text',
		name,
		required = false,
		variant = 'login',
		disabled = false
	}: Props = $props();
</script>

<div class="input-group">
	<label for={name} class="label label--{variant}">
		{label}
	</label>

	<input
		class="input input--{variant}"
		bind:value
		{onfocus}
		{placeholder}
		{type}
		{name}
		{required}
		{disabled}
	/>
</div>

<style>
	.input {
		width: 100%;
		box-sizing: border-box;
		outline: none;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	/* FORM */
	.input--form {
		width: 250px;
		height: 30px;
		padding: 8px 14px;
		font-size: var(--s);
		color: var(--text-secondary);
		background: var(--bg-primary);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}

	.input-group {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
	}

	/* États communs */
	.input:focus {
		border-color: var(--bg-tertiary);
		box-shadow: 0 0 0 3px rgb(142 142 147 / 15%);
	}

	.input:disabled {
		background: var(--bg-tertiary);
		opacity: 0.6;
		cursor: not-allowed;
	}

	/* Labels */
	.label {
		font-family: var(--font-primary);
		font-size: var(--m);
		font-weight: 500;
		color: var(--text-primary);
	}

	.label--form {
		color: var(--text-primary);
		font-size: var(--s);
		font-weight: 400;
	}
</style>
