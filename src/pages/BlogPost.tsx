import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, Building2, CalendarDays, Hammer, Phone } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { postBySlug, posts } from '../posts';
import { full, Photo, PHONE_RAW, thumb } from '../data';
import { Reveal, SplitReveal } from '../components/motion';
import Lightbox from '../components/Lightbox';

const BlogPost: React.FC = () => {
    const { slug } = useParams();
    const post = postBySlug(slug);
    const heroRef = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
    const [open, setOpen] = useState<number | null>(null);

    const list: Photo[] = useMemo(() => (post ? post.sections.flatMap((s) => s.images).map((id) => ({ id, cat: post.slug, title: post.short })) : []), [post]);

    useEffect(() => {
        window.scrollTo(0, 0);
        if (post) document.title = `${post.title} | 삼호건축기와 시공일지`;
    }, [post]);

    if (!post) return <Navigate to="/blog" replace />;
    const idx = posts.indexOf(post);
    const prev = posts[idx - 1];
    const next = posts[idx + 1];

    return (
        <main className="post">
            <section ref={heroRef} className="post-hero">
                <motion.img src={full(post.cover)} alt={post.title} style={{ y }} initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} />
                <div className="post-hero-shade" />
                <div className="container post-hero-text">
                    <motion.span className="post-badge" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>{post.short}</motion.span>
                    <h1><SplitReveal text={post.title} delay={0.2} stagger={0.02} /></h1>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>{post.subtitle}</motion.p>
                </div>
            </section>

            <div className="container post-layout">
                <aside className="post-aside">
                    <dl>
                        <div><dt><CalendarDays size={16} /> 시공 기간</dt><dd>{post.period}</dd></div>
                        <div><dt><Building2 size={16} /> 현장</dt><dd>{post.place}</dd></div>
                        <div><dt><Hammer size={16} /> 공사 내용</dt><dd>{post.work}</dd></div>
                    </dl>
                    <nav className="post-toc" aria-label="목차">
                        {post.sections.map((s, i) => <a key={i} href={`#sec-${i}`}>{String(i + 1).padStart(2, '0')} {s.heading.split(' — ')[0]}</a>)}
                    </nav>
                    <a className="btn btn-gold btn-block" href={`tel:${PHONE_RAW}`}><Phone size={16} /> 비슷한 공사 상담</a>
                </aside>

                <article className="post-body">
                    <Reveal><p className="post-lead">{post.summary}</p></Reveal>
                    {post.sections.map((s, i) => (
                        <section key={i} id={`sec-${i}`} className="post-sec">
                            <Reveal><h2><em>{String(i + 1).padStart(2, '0')}</em>{s.heading}</h2></Reveal>
                            {s.body.map((b, j) => <Reveal key={j} delay={0.05 * j}><p>{b}</p></Reveal>)}
                            <div className={`post-imgs n${Math.min(s.images.length, 4)}`}>
                                {s.images.map((id, k) => (
                                    <Reveal key={id} delay={k * 0.08}>
                                        <button className="post-img" onClick={() => setOpen(list.findIndex((p) => p.id === id))} aria-label="사진 크게 보기">
                                            <img src={s.images.length === 1 ? full(id) : thumb(id)} alt={`${s.heading} 사진 ${k + 1}`} loading="lazy" />
                                        </button>
                                    </Reveal>
                                ))}
                            </div>
                        </section>
                    ))}
                    <Reveal className="post-tags">{post.tags.map((t) => <span key={t}>#{t}</span>)}</Reveal>
                    <Reveal className="post-cta">
                        <div>
                            <strong>우리 집 지붕도 이렇게 고칠 수 있을까요?</strong>
                            <p>사진 몇 장만 보내주시면 무료로 상담해 드립니다.</p>
                        </div>
                        <a className="btn btn-gold" href={`tel:${PHONE_RAW}`}><Phone size={16} /> 전화 상담</a>
                        <Link className="btn btn-ghost-light" to="/#contact">견적 요청</Link>
                    </Reveal>
                    <nav className="post-nav">
                        {prev ? <Link to={`/blog/${prev.slug}`}><small><ArrowLeft size={14} /> 이전 글</small>{prev.title}</Link> : <span />}
                        {next ? <Link to={`/blog/${next.slug}`} className="r"><small>다음 글 <ArrowRight size={14} /></small>{next.title}</Link> : <span />}
                    </nav>
                </article>
            </div>
            <Lightbox list={list} index={open} setIndex={setOpen} />
        </main>
    );
};

export default BlogPost;
