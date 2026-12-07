import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { full, stats, thumb } from '../data';
import { Counter, Reveal, ScrollWords, SplitReveal } from '../components/motion';

const ease = [0.76, 0, 0.24, 1] as const;

const About: React.FC = () => {
    const ref = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y1 = useTransform(scrollYProgress, [0, 1], [80, -80]);
    const y2 = useTransform(scrollYProgress, [0, 1], [160, -160]);
    const rotate = useTransform(scrollYProgress, [0, 1], [0, 240]);

    return (
        <section id="about" ref={ref} className="about section">
            <div className="container about-grid">
                <div className="about-visual">
                    <motion.div className="about-img main" style={{ y: y1 }}>
                        <motion.span className="cover" initial={{ scaleY: 1 }} whileInView={{ scaleY: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.3, ease }} style={{ originY: 0 }} />
                        <img src={full('93f6116f1a45')} alt="기와를 한 장씩 맞추는 장인의 손" loading="lazy" />
                    </motion.div>
                    <motion.div className="about-img sub" style={{ y: y2 }}>
                        <motion.span className="cover" initial={{ scaleX: 1 }} whileInView={{ scaleX: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 1.3, ease, delay: 0.3 }} style={{ originX: 1 }} />
                        <img src={thumb('7f787e58b47e')} alt="완공된 전통 정자" loading="lazy" />
                    </motion.div>
                    <motion.div className="about-badge" style={{ rotate }} aria-hidden>
                        <svg viewBox="0 0 120 120">
                            <defs><path id="circ" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" /></defs>
                            <text><textPath href="#circ">SAMHO ROOF TILE · TRUE CRAFTSMAN · </textPath></text>
                        </svg>
                        <span>匠</span>
                    </motion.div>
                </div>

                <div className="about-copy">
                    <Reveal><span className="eyebrow"><i /> ABOUT SAMHO</span></Reveal>
                    <h2 className="h2"><SplitReveal text="장인의 혼을" inView /><br /><SplitReveal text="지붕에 담습니다" inView delay={0.25} className="clay" /></h2>
                    <ScrollWords text="수천 번의 망치질, 한 장 한 장에 담은 정성. 삼호건축기와는 한식기와·청기와·오지기와 등 각종 전통기와 시공을 전문으로, 축적된 노하우와 풍부한 현장 경험을 바탕으로 전국 어디든 달려갑니다. 비가 새는 지붕, 낡은 지붕의 불안감을 정직한 자재와 숙련된 손으로 해결해 드립니다." />
                    <Reveal delay={0.1}><p className="about-sign">삼호건축기와 대표 <strong>이병집</strong> 외 임직원 일동</p></Reveal>
                </div>
            </div>

            <div className="container stats">
                {stats.map((s, i) => (
                    <Reveal key={s.label} delay={i * 0.12} className="stat">
                        <strong>{s.text ?? <><Counter to={s.value!} /><small>{s.suffix}</small></>}</strong>
                        <span>{s.label}</span>
                    </Reveal>
                ))}
            </div>
        </section>
    );
};

export default About;
