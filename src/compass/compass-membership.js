export function compassMembership(profile) {
  if (!profile?.is_active) return { accountSaving: false, bussola: false, bussolaPaid: false, ria: false }
  const accountSaving = typeof profile.legacy_ria === 'boolean' && typeof profile.legacy_bussola_purchase === 'boolean'
  const bussolaPaid = accountSaving && profile.legacy_bussola_purchase
  const ria = profile.role === 'admin' || profile.legacy_ria === true || !bussolaPaid
  return { accountSaving, bussola: profile.role === 'admin' || (accountSaving && (ria || bussolaPaid)), bussolaPaid, ria }
}
