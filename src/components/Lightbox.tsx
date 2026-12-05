import React, { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categoryLabel, full, Photo, thumb } from '../data';

interface Props { list: Photo[]; index: number | null; setIndex: (i: number | null) => void }

const Lightbox: React.FC<Props> = ({ list, index, setIndex }) => {
    const dir = useRef(0);
    const stripRef = useRef<HTMLDivElement>(null);
    const go = useCallback((d: number) => {
        if (index === null) return;
        dir.current = d;
        setIndex((index + d + list.length) % list.length);
    }, [index, list.length, setIndex]);

    useEffect(() => {
        if (index === null) return;
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIndex(null);
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
        };
        window.addEventListener('keydown', key);
        document.body.style.overflow = 'hidden';
        [1, -1].forEach((d) => { const im = new Image(); im.src = full(list[(index + d + list.length) % list.length].id); });
        stripRef.current?.querySelector('.on')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; };
    }, [index, go, list, setIndex]);

    const onDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.x < -80 || info.velocity.x < -400) go(1);
        else if (info.offset.x > 80 || info.velocity.x > 400) go(-1);
    };

    return (
        <AnimatePresence>
            {index !== null && (
                <motion.div className="lb" role="dialog" aria-modal="true" aria-label="시공 사진 크게 보기"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={(e) => e.target === e.currentTarget && setIndex(null)}>
                    <div className="lb-top">
                        <Link className="lb-post" to={`/blog/${list[index].cat}`} onClick={() => setIndex(null)}>시공일지 보기 →</Link>
                        <span className="lb-count">{categoryLabel[list[index].cat]} <b>{String(index + 1).padStart(2, '0')}</b> / {String(list.length).padStart(2, '0')}</span>
                        <button onClick={() => setIndex(null)} aria-label="닫기"><X size={26} /></button>
                    </div>
                    <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && setIndex(null)}>
                        <AnimatePresence initial={false} custom={dir.current} mode="popLayout">
                            <motion.img
                                key={list[index].id}
                                src={full(list[index].id)}
                                alt={`${list[index].title} ${index + 1}`}
                                custom={dir.current}
                                variants={{
                                    enter: (d: number) => ({ x: d >= 0 ? 300 : -300, opacity: 0, scale: 0.92 }),
                                    center: { x: 0, opacity: 1, scale: 1 },
                                    exit: (d: number) => ({ x: d >= 0 ? -300 : 300, opacity: 0, scale: 0.92 }),
                                }}
                                initial="enter" animate="center" exit="exit"
                                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7} onDragEnd={onDragEnd}
                                draggable={false}
                            />
                        </AnimatePresence>
                        <button className="lb-nav prev" onClick={() => go(-1)} aria-label="이전 사진"><ChevronLeft size={30} /></button>
                        <button className="lb-nav next" onClick={() => go(1)} aria-label="다음 사진"><ChevronRight size={30} /></button>
                    </div>
                    <div className="lb-strip" ref={stripRef}>
                        {list.map((p, i) => (
                            <button key={p.id} className={i === index ? 'on' : ''} onClick={() => { dir.current = i > index ? 1 : -1; setIndex(i); }} aria-label={`${i + 1}번 사진`}>
                                <img src={thumb(p.id)} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default Lightbox;
