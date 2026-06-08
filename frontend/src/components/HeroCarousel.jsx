import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { productService } from '../services/productService';

const PROMOS = [
  { badge: 'Limited time offer', cta: 'Shop now' },
  { badge: 'New arrival', cta: 'Explore' },
  { badge: 'Trending', cta: 'View deal' },
  { badge: 'Best seller', cta: 'Shop now' },
  { badge: 'Hot deal', cta: 'Grab it' },
];

const INTERVAL = 4000;

const HeroCarousel = () => {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    productService.list({ limit: 5, sort: '-createdAt' })
      .then(({ products }) => setSlides(products.filter((p) => p.imageUrl)))
      .catch(() => {});
  }, []);

  const len = slides.length;

  // Auto-advance
  useEffect(() => {
    if (paused || len <= 1) return;
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % len);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [paused, len]);

  const goTo = useCallback((index) => {
    setCurrent(index);
  }, []);

  const next = () => setCurrent((c) => (c + 1) % len);
  const prev = () => setCurrent((c) => (c - 1 + len) % len);

  if (slides.length === 0) return null;

  const slide = slides[current];
  const promo = PROMOS[current % PROMOS.length];

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-gray-900 text-white min-h-[280px] sm:min-h-[340px] animate-fade-in-up motion-reduce:animate-fadeIn"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Slide image */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-all duration-700 ease-out ${
            i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          aria-hidden={i !== current}
        >
          <ProductImage src={s.imageUrl} alt={s.name} category={s.category} className="w-full h-full object-cover" loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-stone-900/85 via-stone-900/50 to-transparent z-20" />

      {/* Content */}
      <div className="relative z-30 h-full flex items-center px-6 py-10 sm:px-12 sm:py-14">
        <div className="max-w-xl" key={slide.id}>
          <span className="inline-block bg-white/20 backdrop-blur text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
            {promo.badge}
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
            {slide.name}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-gray-300">
            <span className="inline-block bg-white/10 rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide mr-2">
              {slide.category}
            </span>
            {slide.stock > 0
              ? `Starting at $${Number(slide.price).toFixed(2)}`
              : 'Out of stock'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`/products/${slide.id}`}>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 font-medium rounded-lg px-5 py-2.5 text-base min-h-11 bg-white text-gray-900 hover:bg-gray-100 transition-colors active:scale-95 transform motion-reduce:active:scale-100 focus:outline-none focus:ring-2 focus:ring-white"
              >
                {promo.cta}
              </button>
            </Link>
            <Link to="/products">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 font-medium rounded-lg px-5 py-2.5 text-base min-h-11 bg-transparent text-white border border-white/30 hover:bg-white/10 transition-colors active:scale-95 transform motion-reduce:active:scale-100 focus:outline-none focus:ring-2 focus:ring-white"
              >
                View all
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur hover:bg-white/25 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Previous slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur hover:bg-white/25 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Next slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white ${
                i === current
                  ? 'bg-white w-6 h-2.5'
                  : 'bg-white/40 hover:bg-white/60 w-2.5 h-2.5'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default HeroCarousel;
