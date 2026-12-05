import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Hammer, Map as MapIcon, ShieldCheck, Wrench } from 'lucide-react';
import { full, strengths } from '../data';
import { Reveal, SplitReveal, TiltCard } from '../components/motion';

const icons = [Hammer, MapIcon, ShieldCheck, Wrench];

const Strengths: React.FC = () => {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], ['-20%', '20%']);
    const scale = useTransform(scrollYProgress, [0, 0.5], [1.3, 1.05]);
    const inset = useTransform(scrollYProgress, [0, 0.35], [8, 0]);
    const clip = useTransform(inset, (v) => `inset(${v}% ${v}% round ${v * 3}px)`);

    return (
        <section className="strengths section">
            <div ref={ref} className="banner">
                <motion.div className="banner-media" style={{ clipPath: clip }}>
                    <motion.img src={full('d6c9204eb41d')} alt="항공에서 내려다본 한옥 기와 지붕" style={{ y, scale }} loading="lazy" />
                    <div className="banner-shade" />
                </motion.div>
                <div className="container banner-text">
                    <span className="eyebrow eyebrow-light"><i /> WHY SAMHO</span>
                    <h2 className="h1"><SplitReveal text="지붕은" inView /><br /><SplitReveal text="건물의 얼굴입니다" inView delay={0.2} className="gold" /></h2>
                </div>
            </div>
            <div className="container strength-grid">
                {strengths.map((s, i) => {
                    const Icon = icons[i];
                    return (
                        <Reveal key={s.title} delay={i * 0.1}>
                            <TiltCard className="strength">
                                <span className="strength-icon"><Icon size={26} /></span>
                                <em>0{i + 1}</em>
                                <h3>{s.title}</h3>
                                <p>{s.desc}</p>
                            </TiltCard>
                        </Reveal>
                    );
                })}
            </div>
        </section>
    );
};

export default Strengths;
