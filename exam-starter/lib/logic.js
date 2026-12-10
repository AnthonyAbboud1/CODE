// TODO: Modify for exam (swap in your domain validation & business rules)
function validateItemInput(data) {
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const category = typeof data.category === 'string' ? data.category.trim() : '';

  if (title.length < 1 || title.length > 255) {
    return { valid: false, error: 'Title must be between 1 and 255 characters.' };
  }
  if (category.length > 100) {
    return { valid: false, error: 'Category must be 100 characters or fewer.' };
  }

  return {
    valid: true,
    error: null,
    title,
    category: category || 'General'
  };
}

function computeSummary(subItems) {
  const count = Array.isArray(subItems) ? subItems.length : 0;
  const totalValue = Array.isArray(subItems)
    ? subItems.reduce((sum, s) => sum + Number(s.value || 0), 0)
    : 0;
  return { count, totalValue };
}

module.exports = {
  validateItemInput,
  computeSummary
};
