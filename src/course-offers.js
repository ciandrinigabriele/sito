export const courseOffers = Object.freeze({
  bussola: Object.freeze({ name: 'Bussola dei Valori', cents: 4700, destination: '/area-clienti/bussola/' }),
  ria: Object.freeze({ name: 'Respira · Immagina · Agisci', cents: 29700, destination: '/area-clienti/' }),
  'ria-upgrade': Object.freeze({ name: 'Respira · Immagina · Agisci per chi ha la Bussola', cents: 25000, destination: '/area-clienti/' }),
})

export function courseOffer(code) {
  return Object.hasOwn(courseOffers, code) ? courseOffers[code] : null
}

export function availableCourseOffer(requested, access) {
  if (access.blocked || access.ria) return null
  if (requested === 'bussola') return access.bussola ? null : 'bussola'
  return access.bussolaPaid ? 'ria-upgrade' : 'ria'
}

export function coursePrice(code) {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(courseOffers[code].cents / 100)
}

export const courseShop = '/area-clienti/acquista/'
export const coursePurchaseLink = (offer) => `${courseShop}?offerta=${encodeURIComponent(offer)}`
