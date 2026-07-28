// Pure validation for the Report Issue form — kept separate from the screen
// so it can be unit tested without rendering any UI.
function isReportFormValid({ title, location }) {
  return Boolean(title && title.trim() && location && location.trim());
}

module.exports = { isReportFormValid };
