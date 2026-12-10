// EXAM PATTERN: Pure domain/business logic separated from Express routes
function normalizeTitle(raw) {
  return typeof raw === 'string' ? raw.trim() : '';
}

function isValidTitle(title) {
  return title.length >= 1 && title.length <= 100;
}

module.exports = {
  normalizeTitle,
  isValidTitle
};
