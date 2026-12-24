// ============================================================================
// INDEPENDENT FEATURE CONTROLS
// Toggle each feature independently by setting `true` or `false`.
// When both are `false`, the original website operates unchanged.
// ============================================================================

const ENABLE_PASSWORD_PROTECTION = true;
const ENABLE_HN_WATERMARK = true;

window.HN_FEATURES = Object.freeze({
  ENABLE_PASSWORD_PROTECTION,
  ENABLE_HN_WATERMARK,
});
