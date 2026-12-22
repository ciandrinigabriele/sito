import React from 'react'
import { courseOffer, coursePrice } from './course-offers.js'

export function ClientPurchasePending({ Layout }) {
  const selected = new URLSearchParams(window.location.search).get('offerta')
  const code = courseOffer(selected) ? selected : 'ria'
  const upgrade = code === 'ria-upgrade'

  return <Layout eyebrow="Area Clienti" title={courseOffer(code).name} text="Il pagamento online è in preparazione.">
    <p>{upgrade ? 'Prezzo riservato a chi ha già acquistato la Bussola ' : 'Prezzo '}<strong>{coursePrice(code)}</strong></p>
    <a className="caTextLink" href={upgrade ? '/area-clienti/bussola/' : '/area-clienti/'}>{upgrade ? 'Torna alla Bussola' : 'Torna all’area clienti'}</a>
  </Layout>
}
