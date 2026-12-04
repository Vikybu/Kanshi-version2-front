
<script lang="ts" generics="T">
  type Props = {
    items: T[];
    value: T | null;
    labelKey: keyof T;
    valueKey: keyof T;
    placeholder?: string;
    onChange?: (value: T | null) => void;
  };

  let {
    items,
    value = $bindable(),
    labelKey,
    valueKey,
    placeholder = 'Sélectionner...',
    onChange
  }: Props = $props();

  let isOpen = $state(false);

  function selectItem(item: T) {
    value = item;
    isOpen = false;
    onChange?.(item);
  }
</script>

<div class="select">
  <button
    type="button"
    aria-expanded={isOpen}
    onclick={() => isOpen = !isOpen}
  >
    {value ? String(value[labelKey]) : placeholder}
  </button>

  {#if isOpen}
    <ul>
      {#each items as item (item[valueKey])}
        <li>
          <button
            type="button"
            onclick={() => selectItem(item)}
          >
            {String(item[labelKey])}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
