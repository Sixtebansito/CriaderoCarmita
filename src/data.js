import entero from './assets/cuy-entero-bandeja.jpg';
import abierto from './assets/cuy-abierto.jpg';
import alinado from './assets/cuy-alinado-vacio.jpg';
import abono from './assets/abono-sacos.jpg';
import lomo from './assets/lomo-cuy.jpg';
import pulpa from './assets/cuy-enrollado-bandeja.jpg';

export const WHATSAPP = '593967541350'; // número del emprendimiento
export const PHONE_SHOW = '096 754 1350';
export const PHONE_PERSONAL = '099 493 2786';
export const EMAIL = 'carmen.haro1609@gmail.com';
// Pendiente: cambiar Instagram y Facebook por las cuentas reales
export const SOCIAL = {
  tiktok: 'https://www.tiktok.com/@cuyes_carmita',
  instagram: 'https://www.instagram.com/',
  facebook: 'https://www.facebook.com/',
};

export const SIZES = [
  { id: 's', label: 'Pequeño', min: 800, max: 850 },
  { id: 'm', label: 'Mediano', min: 900, max: 950 },
  { id: 'l', label: 'Grande', min: 1000, max: 1050 },
  { id: 'xl', label: 'Extra', min: 1050, max: null },
];

export const sizeText = (s) => (s.max ? `${s.min}–${s.max} g` : `${s.min} g o más`);

export const FEATURED = [
  {
    id: 'tradicional',
    name: 'Cuy tradicional',
    desc: 'Entero, pelado y limpio, listo para el horno o la brasa. El que piden los restaurantes cada semana.',
    img: entero,
    alt: 'Tres cuyes enteros pelados sobre una bandeja blanca',
  },
  {
    id: 'lomo',
    name: 'Lomo de cuy',
    desc: 'Corte enrollado y limpio para platos de autor y presentaciones de restaurante.',
    img: lomo,
    alt: 'Lomos de cuy enrollados, apilados sobre fondo azul',
  },
  {
    id: 'pulpa',
    name: 'Pulpa o cuy deshuesado',
    desc: 'Carne sin hueso, enrollada en bandeja. Lista para rellenar o llevar a la plancha.',
    img: pulpa,
    alt: 'Cuatro cuyes deshuesados y enrollados en una bandeja blanca',
  },
  {
    id: 'adobado',
    name: 'Cuy adobado',
    desc: 'Adobado con nuestra receta y sellado al vacío. Llega listo para cocinar y se guarda mejor en la cámara.',
    img: alinado,
    alt: 'Cuyes adobados en fundas selladas al vacío',
  },
  {
    id: 'deshuesado',
    name: 'Cuy deshuesado',
    desc: 'Abierto y sin huesos, a mano, para rellenar, enrollar o llevar a la plancha sin perder tiempo en cocina.',
    img: abierto,
    alt: 'Cuy deshuesado y abierto sobre una mesa de acero',
    video: true,
  },
];

export const ABONO = {
  id: 'abono',
  name: 'Abono orgánico de cuy',
  desc: 'Dale fuerza a tus árboles y cosecha mejores frutos. Se entrega en sacos de 20 kg.',
  unit: 'Saco de 20 kg',
  facts: ['Ideal para árboles frutales', 'Aplicación recomendada: 3 a 5 kg por árbol en producción'],
  img: abono,
  alt: 'Dos sacos de abono orgánico de cuy, uno marcado 20 kg, junto a un árbol de aguacate',
};

export const MORE = [
  { id: 'asado', name: 'Cuy asado', desc: 'Listo para servir, por encargo.' },
  { id: 'en-pie', name: 'Cuyes en pie', desc: 'Animales vivos de nuestra crianza.' },
  { id: 'pie-cria', name: 'Pie de cría', desc: 'Reproductores para iniciar o renovar su criadero.' },
];

export const ZONES = [
  'Centro Histórico (Quito)',
  'Nayón',
  'Yaruquí',
  'Guayllabamba',
  'Otro sector de Pichincha',
  'Puyo',
  'Envío nacional (Tramaco Express)',
];

export const MARQUEE = [
  'Pedidos martes y miércoles · entrega el jueves',
  'Premio Emprendedor del Año · Pichincha Emprende',
  'Crianza propia desde 2013',
  'Envíos a todo el país por Tramaco Express',
  'Cuy para hoteles y restaurantes',
];
