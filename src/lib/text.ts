/** Lower case without accents, so "cafe" finds "Café". */
export function plain(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}
