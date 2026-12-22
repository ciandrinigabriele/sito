import React from 'react'
import './compass-charts.css'

const decimal = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 })
const score = (value) => value === null ? '—' : decimal.format(value)
const labelLines = (value) => (value.match(/.{1,16}(?:\s|$)|.{1,16}/gu) || []).map((line) => line.trim())

export function CompassGapChart({ gaps }) {
  if (!gaps.length) return <p>Aggiungi dei valori per vedere il confronto.</p>
  return <div className="compassGap">
    <div className="compassGapLegend" aria-hidden="true"><span>Importanza</span><span>Spazio oggi</span></div>
    <div className="compassGapBars" aria-hidden="true">{gaps.map((item) => <div key={item.id}>
      <strong>{item.label}</strong>{item.gap >= 4 && <span className="compassGapBadge">Poco spazio</span>}
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" width="100%" height="22" focusable="false">
        <rect width="100" height="4" rx="1" fill="#e6ece3" /><rect width={10 * item.importance} height="4" rx="1" fill="#254537" />
        <rect y="6" width="100" height="4" rx="1" fill="#e6ece3" />
        {item.presence !== null && <rect y="6" width={10 * item.presence} height="4" rx="1" fill={item.gap >= 4 ? '#b65330' : '#688344'} />}
      </svg>
    </div>)}</div>
    <table className="compassGapTable"><caption>Valori, importanza e spazio di oggi</caption><thead><tr><th scope="col">Valore</th><th scope="col" aria-label="Posizione">N.</th><th scope="col">Importanza</th><th scope="col">Spazio oggi</th><th scope="col">Scarto</th></tr></thead>
      <tbody>{gaps.map((item) => <tr key={item.id}><th scope="row">{item.label}</th><td>{item.rank}</td><td>{score(item.importance)}</td><td>{score(item.presence)}</td><td>{score(item.gap)}{item.gap >= 4 && <span className="compassGapBadge">Poco spazio</span>}</td></tr>)}</tbody>
    </table>
  </div>
}

export function CompassRose({ gaps, futureRole, artworkRef }) {
  const rays = Array.from({ length: 8 }, (_, index) => index * 45)
  const role = futureRole?.trim()
  const visualRole = role && (role.length > 38 ? `${role.slice(0, 37)}…` : role)
  return <figure className="compassRose">
    <svg ref={artworkRef} viewBox="0 0 640 610" role="img" focusable="false" xmlns="http://www.w3.org/2000/svg" fontFamily="Georgia, serif" aria-label="La mia Bussola. I valori partono dal nord e seguono in senso orario.">
      <title>La mia Bussola{role && ` · ${role}`}</title>
      <rect width="640" height="610" rx="28" fill="#f5f0e2" />
      <rect x="12" y="12" width="616" height="586" rx="21" fill="none" stroke="#b6a36b" />
      {[93, 107, 129].map((r) => <circle key={r} cx="320" cy="302" r={r} fill="none" stroke="#a9955e" strokeWidth={r === 129 ? 2 : 1} />)}
      {rays.map((angle) => <g key={angle} transform={`rotate(${angle} 320 302)`}>
        <path d={`M320 ${angle % 90 ? 195 : 158} L308 290 L320 302Z`} fill={angle === 0 ? '#214938' : '#a08643'} />
        <path d={`M320 ${angle % 90 ? 195 : 158} L332 290 L320 302Z`} fill="#d5c286" />
      </g>)}
      <circle cx="320" cy="302" r="78" fill="#1e3e32" stroke="#e2d299" strokeWidth="3" />
      <text x="320" y={visualRole ? '287' : '298'} textAnchor="middle" fill="#fff9e8" fontSize="25" fontWeight="bold"><tspan x="320">La mia</tspan><tspan x="320" dy="27">Bussola</tspan></text>
      {visualRole && labelLines(visualRole).map((line, index) => <text key={index} x="320" y={336 + index * 13} textAnchor="middle" fill="#fff9e8" fontSize="12">{line}</text>)}
      {gaps.map((item, index) => {
        const angle = (index * 2 * Math.PI) / gaps.length
        const x = 320 + Math.sin(angle) * 208
        const y = 302 - Math.cos(angle) * 207
        const font = index === 0 ? 24 : index < 3 ? 21 : 18
        const parts = labelLines(item.label)
        return <g key={item.id} transform={`translate(${x} ${y})`} textAnchor="middle">
          <title>{item.rank}. {item.label}{item.gap >= 4 ? ' · Poco spazio' : ''}</title>
          <text y="-12" fill="#755921" fontSize="15" fontWeight="bold">{index === 0 ? 'NORD · 1' : item.rank}</text>
          <text y="11" fill={item.gap >= 4 ? '#913d26' : '#18392e'} fontSize={font} fontWeight="bold">
            {parts.slice(0, 3).map((part, line) => <tspan key={line} x="0" dy={line ? font : 0}>{part}{line === 2 && parts.length > 3 ? '…' : ''}</tspan>)}
          </text>
          {item.gap >= 4 && <text y={31 + Math.min(parts.length - 1, 2) * font} fill="#913d26" fontSize="14">Poco spazio</text>}
        </g>
      })}
    </svg>
    {!!gaps.length && <figcaption className="compassRoseCaption">In ordine dal più importante: {gaps.map(({ label }) => label).join(', ')}.</figcaption>}
  </figure>
}

export async function downloadCompassPng(svg) {
  const source = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 1280
    canvas.height = 1220
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG non disponibile')
    const png = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = png
    link.download = 'la-mia-bussola.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(png), 1000)
  } finally {
    URL.revokeObjectURL(url)
  }
}
