import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ChevronRight, Phone } from 'lucide-react';
import { full, heroSlides, PHONE_RAW } from '../data';
import { Magnetic, SplitReveal } from '../components/motion';
import { scrollToId } from '../hooks/useMediaQuery';

const DURATION = 6500;
const ease = [0.22, 1, 0.36, 1] as const;

const Hero: React.FC = () => {
    const ref = useRef<HTMLElement>(null);
    const [idx, setIdx] = useState(0);
    const [paused, setPaused] = useState(false);
    const delay = sessionStorage.getItem('samho-intro') ? 0.2 : 2.4; // 인트로 이후 등장

    useEffect(() => {
        if (paused) return;
        const t = setTimeout(() => setIdx((i) => (i + 1) % heroSlides.length), DURATION);
        return () => clearTimeout(t);
    }, [idx, paused]);

    useEffect(() => { // 다음 슬라이드 미리 불러오기
        const img = new Image();
        img.src = full(heroSlides[(idx + 1) % heroSlides.length].id);
    }, [idx]);

    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
    const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '60%']);
    const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

    // 마우스 패럴랙스
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 60, damping: 20 });
    const sy = useSpring(my, { stiffness: 60, damping: 20 });
    const hanjaX = useTransform(sx, (v) => v * -40);
    const hanjaY = useTransform(sy, (v) => v * -40);

    return (
        <section
            id="home" ref={ref} className="hero"
            onPointerMove={(e) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); }}
        >
            <motion.div className="hero-bg" style={{ y: bgY }}>
                <AnimatePresence initial={false}>
                    <motion.div
                        key={idx} className="hero-slide"
                        initial={{ opacity: 0, clipPath: 'inset(0 0 0 100%)' }}
                        animate={{ opacity: 1, clipPath: 'inset(0 0 0 0%)' }}
                        exit={{ opacity: 0.6 }}
                        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
                    >
                        <motion.img
                            src={full(heroSlides[idx].id)} alt={heroSlides[idx].caption}
                            initial={{ scale: 1.25 }} animate={{ scale: 1.05 }}
                            transition={{ duration: DURATION / 1000 + 1.5, ease: 'linear' }}
                        />
                    </motion.div>
                </AnimatePresence>
                <div className="hero-shade" />
            </motion.div>

            <motion.div className="hero-hanja" style={{ x: hanjaX, y: hanjaY }} aria-hidden>瓦</motion.div>

            <motion.div className="container hero-content" style={{ y: contentY, opacity: contentOpacity }}>
                <motion.span className="eyebrow eyebrow-light" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay, duration: 0.8 }}>
                    <i /> 40년 기와 외길 · 전국 시공
                </motion.span>
                <h1 className="hero-title">
                    <span className="line"><SplitReveal text="한 장의 기와에" delay={delay + 0.1} /></span>
                    <span className="line"><SplitReveal text="백 년의 지붕을" delay={delay + 0.45} className="gold" /></span>
                    <span className="line"><SplitReveal text="올립니다." delay={delay + 0.8} /></span>
                </h1>
                <motion.p className="hero-desc" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + 1.2, duration: 0.9 }}>
                    한식그을림기와 · 건식기와 · 전통한옥 철거 · 지붕누수공사<br />
                    장인의 손으로 대물림하는 지붕을 약속합니다.
                </motion.p>
                <motion.div className="hero-cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + 1.4, duration: 0.9 }}>
                    <Magnetic>
                        <button className="btn btn-gold" onClick={() => scrollToId('contact')}>무료 견적 받기 <ChevronRight size={18} /></button>
                    </Magnetic>
                    <Magnetic>
                        <a className="btn btn-glass" href={`tel:${PHONE_RAW}`}><Phone size={18} /> 바로 전화하기</a>
                    </Magnetic>
                </motion.div>
            </motion.div>

            <motion.div className="hero-foot container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 1.6 }}>
                <div className="hero-dots" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
                    {heroSlides.map((s, i) => (
                        <button key={s.id} onClick={() => setIdx(i)} aria-label={`${i + 1}번 슬라이드: ${s.caption}`} className={i === idx ? 'on' : ''}>
                            <span className="num">0{i + 1}</span>
                            <span className="track">
                                {i === idx && <motion.span className="fill" initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0.02 : 1 }} transition={{ duration: paused ? 0.3 : DURATION / 1000, ease: 'linear' }} />}
                            </span>
                        </button>
                    ))}
                </div>
                <AnimatePresence mode="wait">
                    <motion.span key={idx} className="hero-caption" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease }}>
                        {heroSlides[idx].caption}
                    </motion.span>
                </AnimatePresence>
                <button className="hero-scroll" onClick={() => scrollToId('about')} aria-label="아래로 스크롤">
                    <span>SCROLL</span>
                    <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}><ArrowDown size={16} /></motion.span>
                </button>
            </motion.div>
        </section>
    );
};

export default Hero;
