import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories, Category, categoryLabel, photos, thumb } from '../data';
import { Reveal, SplitReveal } from '../components/motion';
import Lightbox from '../components/Lightbox';

type Filter = Category | 'all';
const filters: Filter[] = ['all', ...categories];

const Gallery: React.FC<{ limit?: number; page?: boolean }> = ({ limit, page }) => {
    const [filter, setFilter] = useState<Filter>('all');
    const [open, setOpen] = useState<number | null>(null);
    const list = useMemo(() => (filter === 'all' ? photos : photos.filter((p) => p.cat === filter)), [filter]);
    const shown = limit ? list.slice(0, limit) : list;
    const count = (f: Filter) => (f === 'all' ? photos.length : photos.filter((p) => p.cat === f).length);

    return (
        <section id="gallery" className={`gallery section ${page ? 'gallery-page' : ''}`}>
            <div className="container">
                <div className="gallery-head">
                    <div>
                        <Reveal><span className="eyebrow"><i /> PORTFOLIO</span></Reveal>
                        <h2 className="h2">{page ? <SplitReveal text="전체 시공 갤러리" /> : <SplitReveal text="현장이 증명합니다" inView />}</h2>
                    </div>
                    <LayoutGroup id="gfilter">
                        <div className="chips" role="tablist" aria-label="갤러리 분류">
                            {filters.map((f) => (
                                <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                                    {filter === f && <motion.span layoutId="chip" className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                                    <span className="chip-label">{categoryLabel[f]} <sup>{count(f)}</sup></span>
                                </button>
                            ))}
                        </div>
                    </LayoutGroup>
                </div>

                <motion.div layout className="ggrid">
                    <AnimatePresence mode="popLayout">
                        {shown.map((p, i) => (
                            <motion.button
                                layout key={p.id} className={`gitem ${i % 7 === 0 ? 'wide' : ''} ${i % 5 === 3 ? 'tall' : ''}`}
                                initial={{ opacity: 0, scale: 0.85, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 12) * 0.03 }}
                                onClick={() => setOpen(list.indexOf(p))}
                                aria-label={`${p.title} 크게 보기`}
                            >
                                <img src={thumb(p.id)} alt={p.title} loading="lazy" />
                                <span className="gcap">
                                    <small>{categoryLabel[p.cat]}</small>
                                    <b>{p.title}</b>
                                    <Maximize2 size={18} />
                                </span>
                            </motion.button>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {limit && list.length > limit && (
                    <Reveal className="gallery-more">
                        <Link to="/gallery" className="btn btn-dark">전체 시공 사례 보기 ({photos.length}) <ArrowUpRight size={18} /></Link>
                    </Reveal>
                )}
            </div>
            <Lightbox list={list} index={open} setIndex={setOpen} />
        </section>
    );
};

export default Gallery;
