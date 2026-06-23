import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MovieCard from './MovieCard'

function SkeletonCard() {
  return (
    <div style={{ flexShrink: 0, width: 155, borderRadius: 'var(--r-md)', overflow: 'hidden', background: 'var(--canvas-2)' }}>
      <div className="skeleton" style={{ aspectRatio: '2/3', width: '100%' }} />
      <div style={{ padding: 'var(--space-3)' }}>
        <div className="skeleton" style={{ height: 11, width: '80%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 10, width: '45%' }} />
      </div>
    </div>
  )
}

export default function SectionRow({ label, title, items = [], loading }) {
  const rowRef = useRef(null)

  function scroll(dir) {
    rowRef.current?.scrollBy({ left: dir * 600, behavior: 'smooth' })
  }

  return (
    <section style={{ paddingBottom: 'var(--space-7)' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
          <div>
            {label && <p className="section-label">{label}</p>}
            <h2 className="section-title">{title}</h2>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button className="btn btn-icon" onClick={() => scroll(-1)} aria-label="Scroll left"><ChevronLeft size={16} /></button>
            <button className="btn btn-icon" onClick={() => scroll(1)} aria-label="Scroll right"><ChevronRight size={16} /></button>
          </div>
        </div>
        <div ref={rowRef} style={{ display: 'flex', gap: 'var(--space-3)', overflowX: 'auto', paddingBottom: 'var(--space-2)', scrollbarWidth: 'none' }}>
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
            : items.map(item => <MovieCard key={item.id} item={item} />)
          }
        </div>
      </div>
    </section>
  )
}