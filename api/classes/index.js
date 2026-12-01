const { supabase } = require('../../lib/supabase');
const { requireAdmin } = require('../../lib/http');

const MAX_OLD_CLASSES_SHOWN = 10;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function withComputed(row) {
  const spotsLeft = Math.max(0, row.max_participants - row.held_count);
  const reservedCount = Math.max(0, row.held_count - row.confirmed_count);
  const expired = !!row.ends_at && new Date(row.ends_at) < new Date();
  const notYetReleased = !!row.release_at && new Date(row.release_at) > new Date();
  // "Over": the end date has passed (or, without an end date, the start has).
  const isPast = new Date(row.ends_at || row.starts_at) < new Date();
  return {
    ...row,
    spots_left: spotsLeft,
    reserved_count: reservedCount,
    registration_open: !!row.is_open && spotsLeft > 0 && !expired && !notYetReleased,
    is_expired: expired,
    is_past: isPast,
    not_yet_released: notYetReleased,
  };
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    const { data, error } = await supabase
      .from('class_availability')
      .select('*')
      .order('starts_at', { ascending: true });

    if (error) return res.status(500).json({ error: error.message });

    const computed = data.map(withComputed);
    const admin = await requireAdmin(req);

    if (!admin) {
      // This visitor's own reserved seats: they don't count against them.
      const token = String(req.headers['x-cart-token'] || '');
      if (UUID_RE.test(token)) {
        const { data: holds, error: holdErr } = await supabase
          .from('cart_holds')
          .select('class_id,expires_at')
          .eq('token', token)
          .gt('expires_at', new Date().toISOString());
        if (!holdErr && holds) {
          for (const h of holds) {
            const c = computed.find((x) => x.id === h.class_id);
            if (!c) continue;
            c.held_by_me = true;
            c.hold_seconds_left = Math.max(0, Math.round((new Date(h.expires_at).getTime() - Date.now()) / 1000));
            c.spots_left = Math.min(c.max_participants, c.spots_left + 1);
          }
        }
      }
      // Public: hide classes whose end date has passed. Classes that are not
      // released yet ARE returned (the app shows them greyed out until the
      // release time); the server still refuses registrations before then.
      return res.status(200).json(computed.filter((c) => !c.is_expired));
    }

    // Admin: show all current/upcoming classes (including not-yet-released
    // ones), plus up to the 10 most recently-ended classes underneath.
    const current = computed.filter((c) => !c.is_expired);
    const old = computed
      .filter((c) => c.is_expired)
      .sort((a, b) => new Date(b.ends_at) - new Date(a.ends_at))
      .slice(0, MAX_OLD_CLASSES_SHOWN);

    return res.status(200).json([...current, ...old]);
  }

  if (req.method === 'POST') {
    const admin = await requireAdmin(req);
    if (!admin) return res.status(401).json({ error: 'Unauthorized' });

    const {
      title, description, starts_at, ends_at, weekday, location, location_url,
      max_participants, price_dkk, release_at, announce_before_release, payment_options,
    } = req.body || {};
    const paymentOptions = ['both', 'mobilepay', 'pay_at_class'].includes(payment_options) ? payment_options : 'both';
    if (!title || !starts_at || !max_participants || price_dkk == null) {
      return res.status(400).json({ error: 'title, starts_at, max_participants and price_dkk are required' });
    }

    const { data, error } = await supabase
      .from('classes')
      .insert({
        title, description, starts_at, ends_at: ends_at || null, weekday, location, location_url: location_url || null,
        max_participants, price_dkk, payment_options: paymentOptions,
        release_at: release_at || null,
        announce_before_release: !!announce_before_release && !!release_at,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(withComputed({ ...data, confirmed_count: 0, held_count: 0 }));
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
};
