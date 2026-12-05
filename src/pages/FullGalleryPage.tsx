import React, { useEffect } from 'react';
import Gallery from '../sections/Gallery';
import Contact from '../sections/Contact';

const FullGalleryPage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = '시공 갤러리 | 삼호건축기와';
        return () => { document.title = '삼호건축기와 | 한식 기와 시공 및 지붕공사 전문업체'; };
    }, []);
    return (
        <main>
            <Gallery page />
            <Contact />
        </main>
    );
};

export default FullGalleryPage;
