import { useEffect, useRef, useState } from 'react';
import logo from './assets/logo.png';
import bandeja from './assets/cuy-enrollado-bandeja.jpg';
import banner from './assets/banner-plato-estrella.jpg';
import colgados from './assets/cuyes-colgados.jpg';
import premio from './assets/premio-pichincha-emprende.jpg';
import { nextDelivery, formatDay } from './delivery.js';
import {
  WHATSAPP, PHONE_SHOW, PHONE_PERSONAL, EMAIL, SOCIAL, SIZES, sizeText,
  FEATURED, ABONO, MORE, ZONES, MARQUEE,
} from './data.js';

const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useCart() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('carmita-pedido')) || []; } catch { return []; }
  });
  useEffect(() => localStorage.setItem('carmita-pedido', JSON.stringify(items)), [items]);
  const add = (item) => setItems((prev) => {
    const found = prev.find((i) => i.key === item.key);
    return found
      ? prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i))
      : [...prev, item];
  });
  const setQty = (key, qty) => setItems((prev) =>
    qty < 1 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty } : i)));
  return { items, add, setQty, clear: () => setItems([]) };
}

/* Visor de balanza: el gramaje elegido corre hasta su valor */
function ScaleReadout({ size }) {
  const [shown, setShown] = useState(size.min);
  const from = useRef(size.min);
  useEffect(() => {
    if (reduceMotion()) { setShown(size.min); from.current = size.min; return; }
    const start = performance.now(), a = from.current, b = size.min;
    let raf;
    const tick = (t) => {
      const p = Math.min((t - start) / 420, 1);
      const v = Math.round(a + (b - a) * (1 - Math.pow(1 - p, 4)));
      setShown(v); from.current = v;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [size.min]);
  return (
    <div className="readout">
      <span className="readout-label">{size.label}</span>
      <span className="readout-value" aria-hidden="true">
        {shown}{size.max ? `–${shown + size.max - size.min} g` : ' g o más'}
      </span>
    </div>
  );
}

function Stepper({ value, onChange, label, min = 1 }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Quitar uno" disabled={value <= min}>
        <i className="bi bi-dash" aria-hidden="true" />
      </button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Sumar uno"><i className="bi bi-plus" aria-hidden="true" /></button>
    </div>
  );
}

function ProductCard({ p, onAdd }) {
  const [size, setSize] = useState(SIZES[1]);
  const [qty, setQty] = useState(1);
  const [play, setPlay] = useState(false);
  const add = () => {
    onAdd({ key: `${p.id}-${size.id}`, name: p.name, size: sizeText(size), qty });
    setQty(1);
  };
  return (
    <article className="product">
      <div className="product-media">
        {play
          ? <video src="/deshuesado.mp4" poster="/deshuesado-poster.jpg" autoPlay loop muted playsInline />
          : <img src={p.img} alt={p.alt} loading="lazy" />}
        {p.video && (
          <button className="media-toggle" onClick={() => setPlay(!play)}>
            <i className={`bi ${play ? 'bi-image' : 'bi-play-fill'}`} aria-hidden="true" />
            {play ? 'Ver foto' : 'Ver cómo lo deshuesamos'}
          </button>
        )}
      </div>
      <div className="product-body">
        <h3>{p.name}</h3>
        <p>{p.desc}</p>
        <fieldset className="sizes">
          <legend>Gramaje por unidad</legend>
          <ScaleReadout size={size} />
          <div className="size-options">
            {SIZES.map((s) => (
              <label key={s.id} className={s.id === size.id ? 'on' : ''}>
                <input type="radio" name={`size-${p.id}`} checked={s.id === size.id} onChange={() => setSize(s)} />
                <span>{sizeText(s)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="product-actions">
          <Stepper value={qty} onChange={setQty} label={`Cantidad de ${p.name}`} />
          <button className="btn btn-gold" onClick={add}>
            <i className="bi bi-bag-plus" aria-hidden="true" /> Agregar al pedido
          </button>
        </div>
      </div>
    </article>
  );
}

function AbonoCard({ p, onAdd }) {
  const [qty, setQty] = useState(1);
  return (
    <article className="product">
      <div className="product-media"><img src={p.img} alt={p.alt} loading="lazy" /></div>
      <div className="product-body">
        <h3>{p.name}</h3>
        <p>{p.desc}</p>
        <div className="readout unit-readout"><span className="readout-label">Presentación</span><span className="readout-value">{p.unit}</span></div>
        <ul className="abono-facts">
          {p.facts.map((f) => <li key={f}><i className="bi bi-check2" aria-hidden="true" /> {f}</li>)}
        </ul>
        <div className="product-actions">
          <Stepper value={qty} onChange={setQty} label="Cantidad de sacos" />
          <button className="btn btn-gold" onClick={() => { onAdd({ key: p.id, name: p.name, size: p.unit, qty }); setQty(1); }}>
            <i className="bi bi-bag-plus" aria-hidden="true" /> Reservar sacos
          </button>
        </div>
      </div>
    </article>
  );
}

const SLIDES = [
  { img: banner, alt: 'Banner de Criadero Carmita: tu próximo plato estrella empieza aquí. Cuy para hoteles y restaurantes, entrega sobre pedido', title: 'Cuatro gramajes para su carta', text: 'De 800 g a más de 1050 g por unidad. Pida el martes o el miércoles y recíbalo el jueves.', href: '#catalogo', cta: 'Ver el catálogo', fit: 'contain' },
  { img: premio, alt: 'Carmita recibe el trofeo Pichincha Emprende, II edición', title: 'Premio Emprendedor del Año', text: 'Reconocida por la Prefectura en Pichincha Emprende, II edición.', href: '#premio', cta: 'Conocer el premio' },
  { img: '/deshuesado-poster.jpg', alt: 'Manos deshuesando un cuy sobre una mesa de acero', title: 'Deshuesado a mano', text: 'Cada cuy se abre y se deshuesa en nuestra sala, listo para rellenar o llevar a la plancha.', href: '#catalogo', cta: 'Ver el catálogo' },
];

function Carousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || reduceMotion()) return;
    const t = setTimeout(() => setI((i + 1) % SLIDES.length), 6500);
    return () => clearTimeout(t);
  }, [i, paused]);
  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);
  return (
    <section className="carousel" aria-roledescription="carrusel" aria-label="Novedades"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="carousel-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map((s, n) => (
          <div className="slide" key={s.title} aria-hidden={n !== i} role="group" aria-roledescription="diapositiva" aria-label={`${n + 1} de ${SLIDES.length}`}>
            <div className={`slide-img ${s.fit === 'contain' ? 'contain' : ''}`}><img src={s.img} alt={s.alt} /></div>
            <div className="slide-text">
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <a className="btn btn-line" href={s.href} tabIndex={n === i ? 0 : -1}>{s.cta} <i className="bi bi-arrow-right" aria-hidden="true" /></a>
            </div>
          </div>
        ))}
      </div>
      <div className="carousel-nav">
        <button onClick={() => go(i - 1)} aria-label="Anterior"><i className="bi bi-chevron-left" aria-hidden="true" /></button>
        <div className="dots">
          {SLIDES.map((s, n) => (
            <button key={s.title} className={n === i ? 'on' : ''} onClick={() => go(n)} aria-label={`Ir a: ${s.title}`} aria-current={n === i} />
          ))}
        </div>
        <button onClick={() => go(i + 1)} aria-label="Siguiente"><i className="bi bi-chevron-right" aria-hidden="true" /></button>
      </div>
    </section>
  );
}

function OrderDrawer({ open, onClose, cart, delivery }) {
  const [form, setForm] = useState({ name: '', business: '', type: 'Restaurante', zone: '', note: '' });
  const [error, setError] = useState('');
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const remote = /Puyo|nacional/.test(form.zone); // fuera de la ruta del jueves
  const send = (e) => {
    e.preventDefault();
    if (!cart.items.length) return setError('Su pedido está vacío. Agregue al menos un producto del catálogo.');
    if (!form.name.trim()) { e.target.elements.name.focus(); return setError('Escriba su nombre para saber quién hace el pedido.'); }
    if (!form.zone) { e.target.elements.zone.focus(); return setError('Elija la zona de entrega para confirmar el día y el envío.'); }
    setError('');
    const msg = [
      'Hola Carmita, quiero hacer este pedido:',
      ...cart.items.map((it) => `• ${it.qty} × ${it.name}${it.size ? ` (${it.size})` : ''}`),
      '',
      `Nombre: ${form.name.trim()}`,
      form.business.trim() ? `Negocio: ${form.business.trim()}` : null,
      `Tipo de cliente: ${form.type}`,
      `Entrega: ${form.zone}, ${remote ? 'fecha por coordinar' : formatDay(delivery.date)}`,
      form.note.trim() ? `Nota: ${form.note.trim()}` : null,
      '',
      '¿Me confirma precio y disponibilidad?',
    ].filter((l) => l !== null).join('\n');
    window.open(waLink(msg), '_blank', 'noopener');
  };

  return (
    <>
      <div className={`scrim ${open ? 'on' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`drawer ${open ? 'on' : ''}`} aria-label="Tu pedido" inert={!open}>
        <header className="drawer-head">
          <h2>Tu pedido</h2>
          <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Cerrar pedido"><i className="bi bi-x-lg" aria-hidden="true" /></button>
        </header>
        <div className="drawer-scroll">
          {cart.items.length === 0 ? (
            <div className="empty">
              <i className="bi bi-basket" aria-hidden="true" />
              <p>Todavía no hay productos. Elija el gramaje en el catálogo y agréguelos aquí.</p>
              <a className="btn btn-line" href="#catalogo" onClick={onClose}>Ir al catálogo</a>
            </div>
          ) : (
            <ul className="lines">
              {cart.items.map((it) => (
                <li key={it.key}>
                  <div>
                    <strong>{it.name}</strong>
                    {it.size && <span>{it.size}</span>}
                  </div>
                  <Stepper value={it.qty} min={0} onChange={(q) => cart.setQty(it.key, q)} label={`Cantidad de ${it.name}`} />
                </li>
              ))}
            </ul>
          )}

          <form className="order-form" onSubmit={send} noValidate>
            <p className="delivery-note">
              <i className="bi bi-truck" aria-hidden="true" />
              <span>{remote ? <>Envío a <strong>{form.zone}</strong>: la fecha se coordina por WhatsApp</> : <>Entrega a restaurantes: <strong>{formatDay(delivery.date)}</strong></>}</span>
            </p>
            <label><span>Nombre</span><input name="name" value={form.name} onChange={set('name')} autoComplete="name" required /></label>
            <label><span>Restaurante u hotel <span className="opt">(opcional)</span></span><input value={form.business} onChange={set('business')} autoComplete="organization" /></label>
            <div className="row">
              <label><span>Cliente</span>
                <select value={form.type} onChange={set('type')}>
                  <option>Restaurante</option><option>Hotel</option><option>Familia</option><option>Criadero</option>
                </select>
              </label>
              <label><span>Zona de entrega</span>
                <select name="zone" value={form.zone} onChange={set('zone')} required>
                  <option value="">Elegir…</option>
                  {ZONES.map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
            </div>
            <label><span>Nota <span className="opt">(opcional)</span></span><textarea rows="2" value={form.note} onChange={set('note')} placeholder="Hora de entrega, corte especial…" /></label>
            {error && <p className="form-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</p>}
            <button className="btn btn-wa" type="submit"><i className="bi bi-whatsapp" aria-hidden="true" /> Enviar pedido por WhatsApp</button>
            <p className="fine">Los precios se confirman por WhatsApp según el gramaje.</p>
            {cart.items.length > 0 && <button type="button" className="link-btn" onClick={cart.clear}>Vaciar pedido</button>}
          </form>
        </div>
      </aside>
    </>
  );
}

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function App() {
  const cart = useCart();
  const [drawer, setDrawer] = useState(false);
  const [nav, setNav] = useState(false);
  const [toast, setToast] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const delivery = nextDelivery();
  const count = cart.items.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 700);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const add = (item) => { cart.add(item); setToast(`${item.qty} × ${item.name} en su pedido`); };
  const closeNav = () => setNav(false);
  const openDrawer = () => { setToast(''); setDrawer(true); };

  return (
    <>
      <a className="skip" href="#catalogo">Saltar al catálogo</a>
      <div className="marquee">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, n) => (
            <span key={n} aria-hidden={n >= MARQUEE.length}>{m}</span>
          ))}
        </div>
      </div>

      <header className="site-header">
        <a href="#inicio" className="brand" aria-label="Criadero Carmita, inicio">
          <img src={logo} alt="" width="58" height="54" />
          <span>Criadero <b>Carmita</b></span>
        </a>
        <nav className={`nav ${nav ? 'open' : ''}`} aria-label="Principal">
          <a href="#catalogo" onClick={closeNav}>Catálogo</a>
          <a href="#pedidos" onClick={closeNav}>Cómo pedir</a>
          <a href="#premio" onClick={closeNav}>Premio</a>
          <a href="#historia" onClick={closeNav}>Historia</a>
          <a href="#contacto" onClick={closeNav}>Contacto</a>
        </nav>
        <button className="order-btn" onClick={openDrawer} aria-label={`Tu pedido, ${count} productos`}>
          <i className="bi bi-basket" aria-hidden="true" /> <span>Tu pedido</span>
          <b className="badge" aria-hidden="true">{count}</b>
        </button>
        <button className="icon-btn menu-btn" onClick={() => setNav(!nav)} aria-expanded={nav} aria-label="Menú">
          <i className={`bi ${nav ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
        </button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <h1>Cuy de crianza propia, en el gramaje exacto de <em>su carta</em></h1>
            <p className="lede">Tradicional, lomo, pulpa, adobado o deshuesado. Desde 2013 criamos y entregamos a restaurantes, hoteles y familias de Quito y Pichincha.</p>
            <div className={`when ${delivery.ordersOpen ? 'open' : ''}`}>
              <span className="when-state"><i className="bi bi-circle-fill" aria-hidden="true" /> {delivery.ordersOpen ? 'Pedidos abiertos hoy' : 'Pedidos martes y miércoles'}</span>
              <span className="when-date">Próxima entrega: <strong>{formatDay(delivery.date)}</strong></span>
            </div>
            <div className="hero-cta">
              <a className="btn btn-gold btn-lg" href="#catalogo"><i className="bi bi-basket" aria-hidden="true" /> Armar mi pedido</a>
              <a className="btn btn-line btn-lg" href={waLink('Hola Carmita, quiero consultar precios de cuy.')} target="_blank" rel="noopener">
                <i className="bi bi-whatsapp" aria-hidden="true" /> Consultar precios
              </a>
            </div>
            <ul className="facts">
              <li><i className="bi bi-award" aria-hidden="true" /> Premio Emprendedor del Año, Pichincha</li>
              <li><i className="bi bi-snow" aria-hidden="true" /> Empacado al vacío</li>
              <li><i className="bi bi-box-seam" aria-hidden="true" /> Envíos nacionales</li>
            </ul>
          </div>
          <figure className="hero-img">
            <img src={bandeja} alt="Cuatro cuyes faenados y enrollados sobre una bandeja, listos para entregar" />
          </figure>
        </section>

        <Carousel />

        <section className="section" id="catalogo">
          <div className="section-head">
            <h2>Catálogo</h2>
            <p>Elija el producto, el gramaje por unidad y la cantidad. Le confirmamos precio y disponibilidad por WhatsApp.</p>
          </div>
          <div className="products">
            {FEATURED.map((p) => <ProductCard key={p.id} p={p} onAdd={add} />)}
            <AbonoCard p={ABONO} onAdd={add} />
          </div>
          <div className="more">
            <h3>También preparamos</h3>
            <ul>
              {MORE.map((m) => (
                <li key={m.id}>
                  <div><strong>{m.name}</strong><span>{m.desc}</span></div>
                  <button className="btn btn-line btn-sm" onClick={() => add({ key: m.id, name: m.name, qty: 1 })} aria-label={`Agregar ${m.name} al pedido`}>
                    <i className="bi bi-plus-lg" aria-hidden="true" /> Agregar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section-gray" id="pedidos">
          <div className="section-head">
            <h2>Cómo pedir</h2>
            <p>Trabajamos sobre pedido para que el cuy llegue fresco a su cocina.</p>
          </div>
          <ol className="week" aria-label="Semana de pedidos">
            {DAYS.map((d, n) => {
              const kind = n === 1 || n === 2 ? 'order' : n === 3 ? 'deliver' : '';
              return (
                <li key={d} className={kind} aria-label={`${d}${kind ? `: ${kind === 'order' ? 'pedidos' : 'entrega'}` : ''}`}>
                  <span className="day">{d}</span>
                  <span className="what">{kind === 'order' ? 'Pedidos' : kind === 'deliver' ? 'Entrega' : ''}</span>
                </li>
              );
            })}
          </ol>
          <p className="week-legend"><span><i className="key" aria-hidden="true" /> Pedidos: martes y miércoles</span><span><i className="key key-deliver" aria-hidden="true" /> Entrega: jueves</span></p>
          <div className="zones">
            <div>
              <h3><i className="bi bi-geo-alt" aria-hidden="true" /> Entregamos en</h3>
              <p>Centro Histórico, Nayón, Yaruquí, Guayllabamba y el resto de Pichincha. También al Puyo.</p>
            </div>
            <div>
              <h3><i className="bi bi-box-seam" aria-hidden="true" /> Envíos nacionales</h3>
              <p>A cualquier ciudad del Ecuador por Tramaco Express, empacado al vacío.</p>
            </div>
            <div>
              <h3><i className="bi bi-chat-dots" aria-hidden="true" /> Sin local físico</h3>
              <p>Todo se coordina por WhatsApp al <a href={waLink('Hola Carmita, quiero hacer un pedido.')} target="_blank" rel="noopener">{PHONE_SHOW}</a>.</p>
            </div>
          </div>
        </section>

        <section className="award" id="premio">
          <div className="award-inner">
            <img src={premio} alt="Carmita recibe el trofeo de Pichincha Emprende, II edición, en el escenario de la Prefectura de Pichincha" loading="lazy" />
            <div className="award-text">
              <h2>Premio Emprendedor del Año</h2>
              <p className="award-org">Pichincha Emprende, II edición · Prefectura de Pichincha</p>
              <p>Un reconocimiento a más de una década de trabajo: de vender en la plaza a abastecer cocinas del Centro Histórico de Quito.</p>
            </div>
          </div>
        </section>

        <section className="section story" id="historia">
          <figure><img src={colgados} alt="Cuyes faenados colgados en la sala de faenamiento" loading="lazy" /></figure>
          <div className="story-text">
            <h2>Todo empezó en la plaza</h2>
            <p>En 2013 Carmita se quedó sin trabajo, con una hija a quien darle estudio. Empezó a criar cuyes y a venderlos en la plaza, a bajo precio, mientras buscaba más mercado.</p>
            <p>Siguió cursos de faenamiento, preparó cuyes adobados y cuartos en las parroquias, y fue tocando puertas de restaurante en restaurante hasta llegar al Centro Histórico, a los hoteles y a las ferias de la Prefectura.</p>
            <p>La diferencia sigue siendo la misma: <strong>calidad, atención y crianza propia.</strong></p>
          </div>
        </section>
      </main>

      <footer className="footer" id="contacto">
        <div className="footer-grid">
          <div>
            <img src={logo} alt="Criadero Carmita" width="120" height="111" loading="lazy" />
            <p>Cuy de crianza propia para restaurantes, hoteles y familias. Quito y Pichincha, con envíos a todo el Ecuador.</p>
          </div>
          <div>
            <h3>Pedidos</h3>
            <p>Martes y miércoles.<br />Entrega a restaurantes los jueves.</p>
            <a className="btn btn-wa" href={waLink('Hola Carmita, quiero hacer un pedido.')} target="_blank" rel="noopener"><i className="bi bi-whatsapp" aria-hidden="true" /> {PHONE_SHOW}</a>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul className="contact">
              <li><i className="bi bi-whatsapp" aria-hidden="true" /> <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener">{PHONE_SHOW}</a></li>
              <li><i className="bi bi-telephone" aria-hidden="true" /> <a href="tel:+593994932786">{PHONE_PERSONAL}</a></li>
              <li><i className="bi bi-envelope" aria-hidden="true" /> <a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            </ul>
            <div className="social">
              {SOCIAL.instagram && <a href={SOCIAL.instagram} target="_blank" rel="noopener" aria-label="Instagram"><i className="bi bi-instagram" aria-hidden="true" /></a>}
              {SOCIAL.facebook && <a href={SOCIAL.facebook} target="_blank" rel="noopener" aria-label="Facebook"><i className="bi bi-facebook" aria-hidden="true" /></a>}
              <a href={SOCIAL.tiktok} target="_blank" rel="noopener" aria-label="TikTok @cuyes_carmita"><i className="bi bi-tiktok" aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <p className="footer-bottom">© {new Date().getFullYear()} Criadero de Cuyes Carmita · Pichincha, Ecuador</p>
      </footer>

      <a className="wa-float" href={waLink('Hola Carmita, quiero información sobre sus cuyes.')} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">
        <i className="bi bi-whatsapp" aria-hidden="true" />
      </a>
      <button className={`to-top ${scrolled ? 'on' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Volver arriba" tabIndex={scrolled ? 0 : -1}>
        <i className="bi bi-chevron-up" aria-hidden="true" />
      </button>

      <div className={`toast ${toast ? 'on' : ''}`} role="status">
        {toast && <><i className="bi bi-check2" aria-hidden="true" /> <span>{toast}</span> <button onClick={openDrawer}>Ver pedido</button></>}
      </div>

      <OrderDrawer open={drawer} onClose={() => setDrawer(false)} cart={cart} delivery={delivery} />
    </>
  );
}
