export const PHONE = '010-5276-3628';
export const PHONE_RAW = '01052763628';

export type Category = 'done' | 'work' | 'aerial';
export interface Photo { id: string; cat: Category; title: string }

export const categoryLabel: Record<Category | 'all', string> = {
    all: '전체',
    done: '완공 · 전경',
    work: '시공 과정',
    aerial: '항공 촬영',
};

const done = ['f48167271341', 'd6c9204eb41d', '204f2d47ef2a', '7f787e58b47e', 'c1368e05c413', '5f738497fae3', 'da5ababcf0f7', 'f2dff2fcda18', '50235beb04a3', '56f13419d520'];
const work = ['93f6116f1a45', 'a4e27b0f25f8', '0b51906486c3', '3436eee0cdfc', '48574326939f', 'bcd7d7099507', '60c1fe6bc29f', '8f32acdcd124', 'a7292601e701', '2970b7f958fc', 'eb2520273081', '5f8318def5da', 'be8dc282313e', '121d21eca7eb', '0809dde13465', '0b45e7a50421', '15f408293e19', 'd302ec5dee97', 'b9b43c9bfa90'];
const aerial = ['0978126db066', '186109e04890', '71ea7786b87d', 'a58425521a25', 'fd05adc70232', '119c21c9af79', '9933a0b7d72c', 'b44465352830', 'b0e458e50bf1'];

const titles: Record<Category, string> = { done: '완공 전경', work: '기와 시공 현장', aerial: '드론 항공 촬영' };

const interleave = (...lists: string[][]) => {
    const out: string[] = [];
    const max = Math.max(...lists.map((l) => l.length));
    for (let i = 0; i < max; i++) lists.forEach((l) => l[i] && out.push(l[i]));
    return out;
};

const catOf = (id: string): Category => (done.includes(id) ? 'done' : work.includes(id) ? 'work' : 'aerial');

export const photos: Photo[] = interleave(done, work, aerial).map((id) => ({ id, cat: catOf(id), title: titles[catOf(id)] }));

export const thumb = (id: string) => `/img/thumb/${id}.webp`;
export const full = (id: string) => `/img/full/${id}.webp`;

export const heroSlides = [
    { id: 'f48167271341', caption: '노을 아래 한옥 지붕' },
    { id: 'd6c9204eb41d', caption: '항공에서 본 한옥 시공' },
    { id: '204f2d47ef2a', caption: '완공된 한식 기와 지붕' },
    { id: '50235beb04a3', caption: '처마 끝에 걸린 풍경' },
];

export const navItems = [
    { name: '회사소개', id: 'about' },
    { name: '사업안내', id: 'services' },
    { name: '시공절차', id: 'process' },
    { name: '시공갤러리', id: 'gallery' },
    { name: '자주 묻는 질문', id: 'faq' },
    { name: '견적문의', id: 'contact' },
];

export const keywords = ['한식그을림기와', '건식기와', '청기와', '오지기와', '전통한옥 철거', '지붕 누수·방수', '지붕 개량·보수', '전국 시공'];

export const services = [
    { no: '01', title: '한식 그을림기와 시공', en: 'Traditional Smoked Tile', desc: '전통 가마에서 그을린 토기와 특유의 깊은 먹빛. 한옥·사찰·정자의 품격을 그대로 살려 시공합니다.', tags: ['한옥', '사찰', '정자'], image: 'bcd7d7099507' },
    { no: '02', title: '건식기와 시공', en: 'Dry-Laid Tile System', desc: '흙을 줄인 건식 공법으로 지붕 하중을 낮추고 공기를 단축합니다. 신한옥·전원주택에 적합합니다.', tags: ['신한옥', '전원주택', '경량'], image: '9933a0b7d72c' },
    { no: '03', title: '청기와 · 오지기와', en: 'Glazed & Onggi Tile', desc: '푸른 청기와부터 윤기 나는 오지기와까지, 건물의 성격에 맞는 기와를 골라 정교하게 시공합니다.', tags: ['청기와', '오지기와', '색상 상담'], image: 'b44465352830' },
    { no: '04', title: '지붕 누수 · 방수', en: 'Leak Repair & Waterproofing', desc: '깨진 기와, 들뜬 용마루, 막힌 골을 찾아 원인부터 잡습니다. 부분 보수부터 전면 방수까지.', tags: ['누수 진단', '부분 보수', '방수'], image: '8f32acdcd124' },
    { no: '05', title: '지붕 개량 · 보수', en: 'Roof Renovation', desc: '낡은 지붕을 걷어내고 서까래·개판·적심까지 점검해 다시 짜 올립니다. 대물림할 수 있는 지붕으로.', tags: ['구조 보강', '전면 교체', '단열'], image: '3436eee0cdfc' },
    { no: '06', title: '전통한옥 철거 · 원상복구', en: 'Demolition & Restoration', desc: '재사용 가능한 기와와 목재를 선별해 안전하게 해체하고, 현장을 깨끗하게 정리합니다.', tags: ['안전 해체', '자재 선별', '현장 정리'], image: '2970b7f958fc' },
];

export const stats: { value?: number; suffix?: string; text?: string; label: string }[] = [
    { value: 40, suffix: '년+', label: '기와 외길 경력' },
    { value: 24, suffix: '시간', label: '연중무휴 상담' },
    { value: photos.length, suffix: '+', label: '공개 시공 사진' },
    { text: '전국', label: '어디든 출장 시공' },
];

export const processSteps = [
    { title: '전화 · 문자 상담', desc: '현재 지붕 상태와 원하시는 공사를 말씀해 주세요. 사진을 보내주시면 더 정확합니다.' },
    { title: '현장 방문 실사', desc: '기와·용마루·처마·누수 부위를 직접 올라가 확인하고 원인을 진단합니다.' },
    { title: '투명한 견적', desc: '자재·인건비·장비비를 항목별로 나눠 알기 쉽게 설명드립니다.' },
    { title: '장인 책임 시공', desc: '숙련 기와공이 책임지고 시공하며, 진행 상황을 수시로 공유해 드립니다.' },
    { title: '준공 · 사후관리', desc: '준공 후에도 문제가 생기면 바로 달려갑니다. 지붕은 시공보다 관리가 중요합니다.' },
];

export const strengths = [
    { title: '40년 장인의 손', desc: '한 장 한 장 손으로 맞추는 전통 기와 시공 노하우.' },
    { title: '전국 어디든', desc: '수도권부터 지방 사찰·한옥마을까지 직접 찾아갑니다.' },
    { title: '책임 시공', desc: '상담부터 준공까지 처음 약속 그대로 책임지고 시공합니다.' },
    { title: '꼼꼼한 사후관리', desc: '준공 후 누수·파손 문제에도 신속하게 대응합니다.' },
];

export const faqs = [
    { q: '견적은 비용이 드나요?', a: '전화·문자 상담과 견적은 무료입니다. 정확한 금액은 현장 실사 후 지붕 면적, 기와 종류, 구조 상태에 따라 항목별로 안내해 드립니다.' },
    { q: '어느 지역까지 시공하시나요?', a: '전국 어디든 시공합니다. 지역과 공사 규모를 알려주시면 일정과 함께 안내해 드립니다.' },
    { q: '비가 새는데 전체를 다시 해야 하나요?', a: '꼭 그렇지는 않습니다. 깨진 기와 교체, 용마루·착고 보수 등 부분 보수로 해결되는 경우가 많습니다. 현장에서 원인을 확인한 뒤 가장 합리적인 방법을 제안드립니다.' },
    { q: '그을림기와와 건식기와는 어떻게 다른가요?', a: '그을림기와는 전통 방식의 토기와로 깊은 먹빛과 고풍스러운 멋이 특징입니다. 건식기와는 흙(보토)을 줄인 건식 공법으로 지붕 무게를 줄이고 공사 기간을 단축할 수 있습니다. 건물 구조와 용도에 맞춰 추천해 드립니다.' },
    { q: '공사 기간은 얼마나 걸리나요?', a: '부분 보수는 하루~수일, 일반 주택 지붕 전면 시공은 규모와 날씨에 따라 보통 수주 정도 소요됩니다. 현장 실사 후 정확한 일정을 안내해 드립니다.' },
    { q: '사찰·문화재 건물도 가능한가요?', a: '사찰, 정자, 한옥마을 등 전통 건축물 시공 경험이 풍부합니다. 건물 성격에 맞는 기와와 공법으로 상담해 드립니다.' },
];
