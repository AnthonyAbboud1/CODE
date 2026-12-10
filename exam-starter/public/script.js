// TODO: Modify for exam (API endpoints and DOM selectors)
const apiError = document.getElementById('api-error');

function showError(message) {
  if (!apiError) return;
  apiError.textContent = message;
  apiError.hidden = !message;
}

// 1. DELETE item on index.ejs
const itemsList = document.getElementById('items-list');
if (itemsList) {
  itemsList.addEventListener('click', async e => {
    const btn = e.target.closest('.delete-item-btn');
    if (!btn) return;
    showError('');

    const id = btn.dataset.id;
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Failed to delete item.');

      itemsList.querySelector(`li[data-item-id="${id}"]`)?.remove();
    } catch {
      showError('Network error while deleting item.');
    }
  });
}

// 2. PATCH status toggle on detail.ejs
const toggleBtn = document.getElementById('toggle-status-btn');
if (toggleBtn) {
  toggleBtn.addEventListener('click', async () => {
    showError('');
    const id = toggleBtn.dataset.id;
    try {
      const res = await fetch(`/api/items/${id}/status`, { method: 'PATCH' });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Failed to update status.');

      document.getElementById('item-status').textContent = data.status;
    } catch {
      showError('Network error while updating status.');
    }
  });
}

// 3. POST new sub-item on detail.ejs
const subItemForm = document.getElementById('sub-item-form');
if (subItemForm) {
  subItemForm.addEventListener('submit', async e => {
    e.preventDefault();
    showError('');

    const itemId = subItemForm.dataset.itemId;
    const noteInput = document.getElementById('sub-note');
    const valueInput = document.getElementById('sub-value');

    try {
      const res = await fetch(`/api/items/${itemId}/sub-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: noteInput.value,
          value: Number(valueInput.value || 0)
        })
      });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Failed to add sub-item.');

      const li = document.createElement('li');
      li.textContent = `${data.subItem.note} (Value: ${data.subItem.value})`;
      document.getElementById('sub-items-list').prepend(li);

      noteInput.value = '';
      valueInput.value = '0';
    } catch {
      showError('Network error while adding sub-item.');
    }
  });
}
