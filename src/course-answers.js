export function textAnswerFields(saved, count) {
  return Array.from({ length: count }, (_, index) => typeof saved?.[index] === 'string' ? saved[index] : '')
}

// La frase iniziale è stata aggiunta dopo: la lettura alternativa resta all'indice 2.
const thoughtAnswerOrder = [0, 4, 1, 2, 3]

export function thoughtFields(saved, { situation, heaviest } = {}) {
  const entries = [...(saved ?? [])]
  entries[0] ??= situation
  entries[4] ??= heaviest
  const answers = textAnswerFields(entries, thoughtAnswerOrder.length)
  return thoughtAnswerOrder.map((position) => answers[position])
}

export function saveThoughtFields(fields) {
  const entries = []
  thoughtAnswerOrder.forEach((position, index) => { entries[position] = fields[index] })
  return entries
}

export function balanceFields(saved) {
  return textAnswerFields(saved?.slice(1), 4)
}

export function saveBalanceFields(balances, track, fields) {
  const saved = balances?.[track] ?? []
  return { ...balances, [track]: [saved[0] ?? '', ...fields, ...saved.slice(fields.length + 1)] }
}

export function saveBridgeFields(saved, formData, visibleChannels) {
  const fields = Object.fromEntries(formData)
  const hiddenChannels = (saved.channels ?? []).filter((channel) => !visibleChannels.includes(channel))
  const channels = [...new Set([...formData.getAll('channels'), ...hiddenChannels])]
  return { ...saved, ...fields, channels }
}
