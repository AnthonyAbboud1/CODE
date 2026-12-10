// EXAM PATTERN: Pure domain logic separated from Express route handlers
const ALLOWED_STATUSES = ['open', 'in_progress', 'completed'];

function nextStatus(current) {
  if (current === 'open') return 'in_progress';
  if (current === 'in_progress') return 'completed';
  return 'completed';
}

function validateProjectTitle(raw) {
  const title = typeof raw === 'string' ? raw.trim() : '';
  if (title.length < 1 || title.length > 80) {
    return { valid: false, error: 'Title must be 1–80 characters.', title };
  }
  return { valid: true, error: null, title };
}

module.exports = {
  ALLOWED_STATUSES,
  nextStatus,
  validateProjectTitle
};
