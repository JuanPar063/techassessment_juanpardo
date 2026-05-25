import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import SunLogo from '../components/SunLogo';

/* ── Scroll reveal helper ─────────────────────────────── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('reveal-visible'); observer.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ── Wave SVG divider ─────────────────────────────────── */
function WaveDivider({ flip = false, fill = '#FAFAF7' }) {
  return (
    <div className="wave-divider" style={{ transform: flip ? 'rotateX(180deg)' : 'none' }}>
      <svg viewBox="0 0 1200 80" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', height: 60 }}>
        <path
          d="M0,40 C200,80 400,0 600,40 C800,80 1000,0 1200,40 L1200,80 L0,80 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  useReveal();

  return (
    <div className="min-h-screen overflow-x-hidden bg-surface text-slate-800 antialiased">

      {/* ── HERO: Video background + Stitch Layout ─────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-primary">
        {/* Wave Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-45 mix-blend-overlay"
            poster="https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1600&q=80"
          >
            <source
              src="https://cdn.mixkit.co/videos/preview/mixkit-ocean-waves-under-a-golden-sunset-29-large.mp4"
              type="video/mp4"
            />
            <source
              src="https://cdn.mixkit.co/videos/preview/mixkit-sea-waves-splashing-on-the-shore-1181-large.mp4"
              type="video/mp4"
            />
          </video>
        </div>

        {/* Grain texture overlay */}
        <div className="absolute inset-0 texture-grain pointer-events-none z-1" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center md:text-left flex flex-col items-center md:items-start text-white">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full border border-secondary/30 bg-secondary/15 backdrop-blur-md float-anim">
            <span className="text-orange-200 font-bold tracking-widest text-xs uppercase flex items-center gap-1.5">
              <SunLogo size={16} className="sun-spin" />
              Sabor a Libertad · Pradomar
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
            <div className="float-anim hidden md:block">
              <SunLogo size={64} />
            </div>
            <h1 
              className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold mb-2 leading-tight drop-shadow-md text-center md:text-left"
              style={{ textShadow: '0 4px 18px rgba(0,0,0,0.35)' }}
            >
              Vive la experiencia <br />
              <span className="italic font-normal font-display">del mar</span>
            </h1>
          </div>

          <p className="text-white/90 text-lg md:text-xl max-w-2xl mb-10 font-light leading-relaxed text-center md:text-left">
            Descubre una propuesta gastronómica inspirada en la cultura surf de Puerto Colombia. Ingredientes frescos, brasas ardientes y la mejor vista al océano en un ambiente sofisticado y relajado.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start w-full sm:w-auto">
            <Link
              to="/book"
              className="bg-primary hover:bg-[#075f7d] text-white px-10 py-4 rounded-full text-lg font-bold transition-all shadow-xl hover:shadow-primary/30 flex items-center justify-center gap-2 group transform active:scale-95 duration-200"
            >
              <span className="material-symbols-outlined transition-transform group-hover:scale-110">restaurant_menu</span>
              Reservar Mesa
            </Link>
            
            <a
              href="#historia"
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 px-10 py-4 rounded-full text-lg font-bold transition-all flex items-center justify-center gap-2 active:scale-95 duration-200"
            >
              <span className="material-symbols-outlined">menu_book</span>
              Nuestra Historia
            </a>
          </div>
        </div>

        {/* Animated wave bottom */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden" style={{ height: 80, zIndex: 5 }}>
          <svg
            viewBox="0 0 2400 80"
            xmlns="http://www.w3.org/2000/svg"
            style={{ position: 'absolute', bottom: 0, width: '200%', height: '100%' }}
            className="wave-anim"
            preserveAspectRatio="none"
          >
            <path
              d="M0,40 C300,80 600,0 900,40 C1200,80 1500,0 1800,40 C2100,80 2400,0 2700,40 L2700,80 L0,80 Z"
              fill="#FAFAF7"
            />
          </svg>
        </div>
      </section>

      {/* ── FEATURES (Bento Inspired) ──────────────────── */}
      <section className="py-24 max-w-7xl mx-auto px-6 bg-surface">
        <div className="text-center mb-16 reveal">
          <h2 className="font-display text-4xl md:text-5xl text-slate-900 mb-4 font-bold">Lo que nos hace únicos</h2>
          <div className="w-20 h-1 bg-secondary mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="reveal bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>set_meal</span>
            </div>
            <h3 className="font-display text-2xl font-bold mb-3 text-slate-800">Pesca del Día</h3>
            <p className="text-slate-600 leading-relaxed">
              Trabajamos con pescadores locales de Puerto Colombia para garantizar que cada plato llegue a tu mesa con el frescor genuino de la costa.
            </p>
          </div>

          {/* Card 2 */}
          <div className="reveal delay-200 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center text-secondary mb-6 group-hover:scale-110 transition-transform duration-300">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
            </div>
            <h3 className="font-display text-2xl font-bold mb-3 text-slate-800">Brasas de Autor</h3>
            <p className="text-slate-600 leading-relaxed">
              Nuestra técnica a la parrilla resalta los sabores marinos naturales, utilizando leña seleccionada para otorgar un ahumado perfecto.
            </p>
          </div>

          {/* Card 3 */}
          <div className="reveal delay-400 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center text-success mb-6 group-hover:scale-110 transition-transform duration-300">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>beach_access</span>
            </div>
            <h3 className="font-display text-2xl font-bold mb-3 text-slate-800">Ambiente Relax</h3>
            <p className="text-slate-600 leading-relaxed">
              Diseñado para desconectar. Un refugio rústico y chic en la orilla de Pradomar con brisa, sol y la mejor puesta de sol.
            </p>
          </div>
        </div>
      </section>

      {/* ── PROCESS & ATMOSPHERE ───────────────────────── */}
      <section id="historia" className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="reveal-left">
              <h2 className="font-display text-4xl md:text-5xl text-slate-900 mb-8 leading-tight font-bold">
                Disfruta de tu mesa en <br />
                <span className="italic font-normal">tres simples pasos</span>
              </h2>

              <div className="space-y-10">
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary/20">
                    1
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-1.5 text-slate-800">Elige tu momento</h4>
                    <p className="text-slate-600">
                      Selecciona la fecha y hora que prefieras. Disponemos de hermosas zonas en la terraza al aire libre o nuestro salón principal.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary/20">
                    2
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-1.5 text-slate-800">Confirma en segundos</h4>
                    <p className="text-slate-600">
                      Recibe confirmaciones al instante. Con tu cuenta de cliente puedes editar o cancelar en caso de cambios de planes.
                    </p>
                  </div>
                </div>

                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary/20">
                    3
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-1.5 text-slate-800">Vive la experiencia</h4>
                    <p className="text-slate-600">
                      Llega y déjate llevar. Nuestro equipo se encargará de recibirte con la mesa lista para degustar los mejores cocteles y mariscos.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side graphic card */}
            <div className="relative reveal-right">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl rotate-2">
                <img
                  className="w-full h-full object-cover"
                  alt="Atmósfera de terraza de restaurante premium frente a la playa al atardecer"
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 glass-card p-6 rounded-2xl shadow-2xl max-w-xs -rotate-2 hidden md:block border border-white/40">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    ))}
                  </div>
                  <span className="font-bold text-slate-800 text-sm">4.9 / 5</span>
                </div>
                <p className="text-xs italic text-slate-600 leading-relaxed">
                  "El pulpo a la brasa y la vista directa a la playa de Pradomar hacen de este lugar algo mágico. ¡Reserva obligada!"
                </p>
                <p className="text-[10px] font-bold mt-2.5 uppercase tracking-wider text-primary">— Isaías S.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── GALLERY ───────────────────────────────────── */}
      <section className="bg-[#0b1b3d] py-24 px-6 relative overflow-hidden">
        {/* Ambient background waves */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
            <path d="M0,200 C200,100 400,300 600,200 C700,150 750,250 800,200" stroke="white" strokeWidth="3" fill="none" />
            <path d="M0,250 C150,150 350,350 550,250 C650,200 750,280 800,250" stroke="white" strokeWidth="2" fill="none" />
          </svg>
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16 reveal">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">Inspiración Costera</h2>
            <p className="text-blue-300 text-lg">Un recorrido por nuestros sabores y locaciones</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=80',
                label: 'Pesca fresca artesanal',
              },
              {
                url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80',
                label: 'Terraza directa al mar',
              },
              {
                url: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&w=600&q=80',
                label: 'Brasas y cocteles premium',
              },
              {
                url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
                label: 'Atardeceres en Pradomar',
              },
            ].map((img, i) => (
              <div
                key={img.label}
                className={`reveal reveal-scale delay-${i * 100 + 100} card-lift relative overflow-hidden rounded-2xl aspect-square group cursor-pointer shadow-lg`}
              >
                <img
                  src={img.url}
                  alt={img.label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <p className="text-white font-semibold text-xs tracking-wide">{img.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ────────────────────────────────── */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 opacity-10 pointer-events-none">
          <span className="material-symbols-outlined text-[350px]" style={{ fontVariationSettings: "'wght' 100" }}>waves</span>
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 reveal">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-full mb-6 float-anim">
            <SunLogo size={44} className="sun-spin" />
          </div>
          
          <h2 className="font-display text-4xl md:text-6xl text-white mb-6 font-bold leading-tight">
            ¿Listo para surfear los sabores?
          </h2>
          <p className="text-white/80 text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed">
            Asegura tu lugar en el rincón más vibrante y relajado de la costa. Las mejores mesas en la terraza se agotan rápido.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/book"
              className="bg-white text-primary hover:bg-surface px-10 py-4 rounded-full text-lg font-bold transition-all shadow-xl hover:scale-105 active:scale-95 duration-200"
            >
              Reservar Mesa Ahora
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="bg-transparent border-2 border-white/40 text-white hover:bg-white/10 px-10 py-4 rounded-full text-lg font-bold transition-all duration-200"
              >
                Panel Administrador
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
