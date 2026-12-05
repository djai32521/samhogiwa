import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Post, posts } from '../posts';
import { thumb } from '../data';
import { Reveal, SplitReveal } from '../components/motion';

export const PostCard: React.FC<{ p: Post; i: number; big?: boolean }> = ({ p, i, big }) => {
    const count = p.sections.reduce((n, s) => n + s.images.length, 0);
    return (
        <Reveal delay={(i % 3) * 0.1} className={`post-card ${big ? 'big' : ''}`}>
            <Link to={`/blog/${p.slug}`}>
                <motion.div className="post-thumb" whileHover="hover" initial="rest">
                    <motion.img src={thumb(p.cover)} alt={p.title} loading="lazy" variants={{ rest: { scale: 1.02 }, hover: { scale: 1.1 } }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
                    <span className="post-badge">{p.short}</span>
                    <span className="post-arrow"><ArrowUpRight size={20} /></span>
                </motion.div>
                <div className="post-meta">
                    <span><CalendarDays size={14} /> {p.period}</span>
                    <span><ImageIcon size={14} /> 사진 {count}장</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
            </Link>
        </Reveal>
    );
};

const BlogPreview: React.FC = () => (
    <section id="blog" className="section blog-preview">
        <div className="container">
            <div className="gallery-head">
                <div>
                    <Reveal><span className="eyebrow"><i /> FIELD JOURNAL</span></Reveal>
                    <h2 className="h2"><SplitReveal text="현장 시공일지" inView /></h2>
                </div>
                <Reveal><Link to="/blog" className="btn btn-dark">전체 시공일지 ({posts.length}) <ArrowUpRight size={18} /></Link></Reveal>
            </div>
            <div className="post-grid">
                {posts.slice(0, 3).map((p, i) => <PostCard key={p.slug} p={p} i={i} />)}
            </div>
        </div>
    </section>
);

export default BlogPreview;
