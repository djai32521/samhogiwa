import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { services, thumb } from '../data';
import { Reveal, SplitReveal } from '../components/motion';
import { scrollToId, useMediaQuery } from '../hooks/useMediaQuery';

type Svc = typeof services[number];

const Card: React.FC<{ s: Svc; i: number }> = ({ s, i }) => (
    <motion.article className="svc-card" whileHover="hover" initial="rest" animate="rest">
        <div className="svc-img">
            <motion.img src={thumb(s.image)} alt={s.title} loading="lazy" variants={{ rest: { scale: 1.05 }, hover: { scale: 1.15 } }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
            <span className="svc-no">{s.no}</span>
        </div>
        <div className="svc-body">
            <small>{s.en}</small>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
            <ul className="tags">{s.tags.map((t) => <li key={t}>#{t}</li>)}</ul>
            <button className="svc-more" onClick={() => scrollToId('contact')} aria-label={`${s.title} 견적 문의`}>
                견적 문의
                <motion.span variants={{ rest: { rotate: 0 }, hover: { rotate: 45 } }}><ArrowUpRight size={18} /></motion.span>
            </button>
        </div>
        <motion.span className="svc-line" variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }} transition={{ duration: 0.5 }} />
        <span className="sr-only">{i + 1}번째 사업</span>
    </motion.article>
);

const Intro = () => (
    <div className="svc-intro">
        <Reveal><span className="eyebrow"><i /> BUSINESS</span></Reveal>
        <h2 className="h2"><SplitReveal text="지붕의 처음부터" inView /><br /><SplitReveal text="끝까지" inView delay={0.2} className="clay" /></h2>
        <Reveal delay={0.2}><p className="lead">신축 기와 시공부터 누수 보수, 철거·원상복구까지. 지붕에 관한 모든 공사를 한 곳에서 책임집니다.</p></Reveal>
    </div>
);

/** 데스크톱: 세로 스크롤이 가로 이동으로 바뀌는 고정 섹션 */
const Horizontal: React.FC = () => {
    const wrap = useRef<HTMLElement>(null);
    const track = useRef<HTMLDivElement>(null);
    const [dist, setDist] = useState(0);
    useLayoutEffect(() => {
        const calc = () => track.current && setDist(track.current.scrollWidth - window.innerWidth);
        calc();
        window.addEventListener('resize', calc);
        return () => window.removeEventListener('resize', calc);
    }, []);
    const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
    const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -dist]), { stiffness: 120, damping: 30, mass: 0.4 });
    const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

    return (
        <section id="services" ref={wrap} className="svc-h" style={{ height: `calc(100vh + ${dist}px)` }}>
            <div className="svc-sticky">
                <motion.div ref={track} className="svc-track" style={{ x }}>
                    <Intro />
                    {services.map((s, i) => <Card key={s.no} s={s} i={i} />)}
                    <div className="svc-end">
                        <p>원하시는 공사가<br />목록에 없나요?</p>
                        <button className="btn btn-dark" onClick={() => scrollToId('contact')}>편하게 물어보세요 <ArrowUpRight size={18} /></button>
                    </div>
                </motion.div>
                <div className="container svc-progress">
                    <span>01</span>
                    <div><motion.i style={{ scaleX: bar }} /></div>
                    <span>0{services.length}</span>
                </div>
            </div>
        </section>
    );
};

const Services: React.FC = () => {
    const desktop = useMediaQuery('(min-width: 1024px)');
    if (desktop) return <Horizontal />;
    return (
        <section id="services" className="section svc-v">
            <div className="container">
                <Intro />
                <div className="svc-grid">
                    {services.map((s, i) => <Reveal key={s.no} delay={(i % 2) * 0.1}><Card s={s} i={i} /></Reveal>)}
                </div>
            </div>
        </section>
    );
};

export default Services;
