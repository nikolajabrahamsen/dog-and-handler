const { supabase } = require('../supabase');

// Reserve a seat the moment a visitor picks a class (see migration 16).
const CART_HOLD_MINUTES = 5;
const MAX_HOLDS_PER_VISITOR = 3;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ERRORS = {
  class_not_found: { status: 404, error: 'Class not found' },
  class_closed: { status: 409, error: 'Registration for this class is closed' },
  class_full: { status: 409, error: 'This class just filled up' },
  too_many_holds: { status: 409, error: 'Too many reserved classes' },
};

module.exports = async function cartHold(req, res) {
  const { action, cart_token: token, class_id: classId } = req.body || {};
  if (!UUID_RE.test(String(token || '')) || !UUID_RE.test(String(classId || ''))) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  if (action === 'release') {
    const { error } = await supabase.rpc('release_hold', { p_token: token, p_class_id: classId });
    if (error) console.error('release_hold error:', error.message);
    return res.status(200).json({ ok: true });
  }

  const { data, error } = await supabase.rpc('hold_class', {
    p_token: token,
    p_class_id: classId,
    p_minutes: CART_HOLD_MINUTES,
    p_max_holds: MAX_HOLDS_PER_VISITOR,
  });

  if (error) {
    const code = Object.keys(ERRORS).find((c) => (error.message || '').includes(c));
    if (code) return res.status(ERRORS[code].status).json({ error: ERRORS[code].error, code, max_holds: MAX_HOLDS_PER_VISITOR });
    // Reservation not available (e.g. migration not run yet): the visitor can
    // still register the normal way, so tell the app to carry on without it.
    console.error('hold_class error:', error.message);
    return res.status(503).json({ error: 'Reservation unavailable', code: 'unavailable' });
  }

  const secondsLeft = Math.max(0, Math.round((new Date(data).getTime() - Date.now()) / 1000));
  return res.status(200).json({ ok: true, expires_at: data, seconds_left: secondsLeft || CART_HOLD_MINUTES * 60 });
};
