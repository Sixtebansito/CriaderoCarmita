// Pedidos martes y miércoles, entrega a restaurantes el jueves.
export function nextDelivery(today = new Date()) {
  const day = today.getDay(); // 0 = domingo … 4 = jueves
  const add = (4 - day + 7) % 7 || 7;
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + add);
  return { date, ordersOpen: day === 2 || day === 3 };
}

export const formatDay = (d) =>
  d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
