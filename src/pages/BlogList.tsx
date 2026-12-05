import React, { useEffect } from 'react';
import { posts } from '../posts';
import { PostCard } from '../sections/BlogPreview';
import { Reveal, SplitReveal } from '../components/motion';

const BlogList: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = '시공일지 | 삼호건축기와';
    }, []);
    return (
        <main className="section blog-page">
            <div className="container">
                <Reveal><span className="eyebrow"><i /> FIELD JOURNAL</span></Reveal>
                <h1 className="h1 blog-title"><SplitReveal text="삼호건축기와 시공일지" /></h1>
                <Reveal delay={0.3}><p className="lead">현장에서 직접 찍은 사진으로 기록한 기와 시공 이야기입니다. 보토 작업부터 기와 잇기, 완공까지 실제 공정을 그대로 보여드립니다.</p></Reveal>
                <div className="post-grid list">
                    {posts.map((p, i) => <PostCard key={p.slug} p={p} i={i} big={i === 0} />)}
                </div>
            </div>
        </main>
    );
};

export default BlogList;
