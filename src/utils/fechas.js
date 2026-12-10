const dos = (n) => String(n).padStart(2, '0')

// 'YYYY-MM-DD' en hora local (toISOString usaría UTC y desfasaría por la noche).
export const formatoISO = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
export const hoyLocal = () => formatoISO(new Date())
