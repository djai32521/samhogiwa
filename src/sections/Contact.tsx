import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Copy, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { PHONE, PHONE_RAW } from '../data';
import { Magnetic, Reveal, SplitReveal } from '../components/motion';

const types = ['신축 기와 시공', '누수 · 부분 보수', '지붕 개량 · 교체', '철거 · 원상복구', '기타 상담'];

interface Form { name: string; phone: string; region: string; type: string; msg: string; agree: boolean }
const empty: Form = { name: '', phone: '', region: '', type: types[0], msg: '', agree: false };

const formatPhone = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
};

const Contact: React.FC = () => {
    const [f, setF] = useState<Form>(empty);
    const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});
    const [done, setDone] = useState<null | { text: string; copied: boolean; mobile: boolean }>(null);
    const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((p) => ({ ...p, [k]: v })); setErr((e) => ({ ...e, [k]: undefined })); };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const er: typeof err = {};
        if (!f.name.trim()) er.name = '성함을 입력해 주세요.';
        if (f.phone.replace(/\D/g, '').length < 9) er.phone = '연락 가능한 번호를 입력해 주세요.';
        if (!f.region.trim()) er.region = '시공 지역을 입력해 주세요.';
        if (!f.agree) er.agree = '개인정보 수집·이용에 동의해 주세요.';
        setErr(er);
        if (Object.keys(er).length) return;

        const text = `[삼호건축기와 견적문의]\n성함: ${f.name}\n연락처: ${f.phone}\n지역: ${f.region}\n공사: ${f.type}\n내용: ${f.msg || '-'}`;
        const mobile = window.matchMedia('(pointer: coarse)').matches;
        let copied = false;
        try { await navigator.clipboard.writeText(text); copied = true; } catch { /* 클립보드 권한 없음 */ }
        setDone({ text, copied, mobile });
        if (mobile) window.location.href = `sms:${PHONE_RAW}?body=${encodeURIComponent(text)}`;
    };

    const field = (k: 'name' | 'phone' | 'region', label: string, ph: string, extra?: Partial<React.InputHTMLAttributes<HTMLInputElement>>) => (
        <label className={`fld ${err[k] ? 'bad' : ''} ${f[k] ? 'filled' : ''}`}>
            <input value={f[k]} placeholder=" " onChange={(e) => set(k, k === 'phone' ? formatPhone(e.target.value) : e.target.value)} {...extra} />
            <span>{label}</span>
            <i className="fld-line" />
            <AnimatePresence>{err[k] && <motion.em initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{err[k]}</motion.em>}</AnimatePresence>
            <small className="sr-only">{ph}</small>
        </label>
    );

    return (
        <section id="contact" className="contact section dark">
            <div className="container contact-grid">
                <div className="contact-info">
                    <Reveal><span className="eyebrow eyebrow-light"><i /> CONTACT</span></Reveal>
                    <h2 className="h2"><SplitReveal text="무료 견적," inView /><br /><SplitReveal text="지금 상담하세요" inView delay={0.2} className="gold" /></h2>
                    <Reveal delay={0.2}><p className="lead">사진 몇 장만 보내주셔도 대략적인 상담이 가능합니다. 정확한 견적은 현장 방문 후 안내해 드립니다.</p></Reveal>
                    <Reveal delay={0.3}>
                        <Magnetic strength={0.15}>
                            <a className="big-phone" href={`tel:${PHONE_RAW}`}>
                                <span className="ring"><Phone size={26} /></span>
                                <span><small>상담 전화 · 터치하면 바로 연결</small>{PHONE}</span>
                            </a>
                        </Magnetic>
                    </Reveal>
                    <ul className="info-list">
                        {[
                            { I: MapPin, k: '시공 지역', v: '전국 어디든 출장 시공' },
                            { I: Clock, k: '상담 시간', v: '연중무휴 24시간' },
                            { I: MessageSquare, k: '문자 상담', v: '사진 첨부 환영', href: `sms:${PHONE_RAW}` },
                        ].map(({ I, k, v, href }, i) => (
                            <Reveal as="li" key={k} delay={0.35 + i * 0.08}>
                                <span className="ii"><I size={20} /></span>
                                <span><small>{k}</small>{href ? <a href={href}>{v}</a> : v}</span>
                            </Reveal>
                        ))}
                    </ul>
                </div>

                <Reveal delay={0.15} className="form-card">
                    <AnimatePresence mode="wait">
                        {!done ? (
                            <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -20 }}>
                                <h3>간편 견적 요청</h3>
                                <div className="fld-row">
                                    {field('name', '성함', '홍길동', { autoComplete: 'name' })}
                                    {field('phone', '연락처', '010-0000-0000', { inputMode: 'tel', autoComplete: 'tel' })}
                                </div>
                                {field('region', '시공 지역 (예: 경기 광주)', '예) 경기 광주')}
                                <div className="type-chips" role="radiogroup" aria-label="공사 종류">
                                    {types.map((t) => (
                                        <button type="button" key={t} role="radio" aria-checked={f.type === t} className={f.type === t ? 'on' : ''} onClick={() => set('type', t)}>
                                            {f.type === t && <motion.span layoutId="type-bg" className="chip-bg" />}
                                            <span className="chip-label">{t}</span>
                                        </button>
                                    ))}
                                </div>
                                <label className={`fld ${f.msg ? 'filled' : ''}`}>
                                    <textarea rows={4} value={f.msg} placeholder=" " onChange={(e) => set('msg', e.target.value)} />
                                    <span>문의 내용 (지붕 상태, 면적, 희망 일정 등)</span>
                                    <i className="fld-line" />
                                </label>
                                <label className={`agree ${err.agree ? 'bad' : ''}`}>
                                    <input type="checkbox" checked={f.agree} onChange={(e) => set('agree', e.target.checked)} />
                                    <span>상담을 위한 개인정보(성함·연락처·지역) 수집·이용에 동의합니다.</span>
                                </label>
                                <motion.button className="btn btn-gold btn-block" type="submit" whileTap={{ scale: 0.97 }}>
                                    <Send size={18} /> 견적 문의 보내기
                                </motion.button>
                                <p className="form-note">모바일에서는 작성한 내용이 문자 앱으로 바로 전달됩니다.</p>
                            </motion.form>
                        ) : (
                            <motion.div key="done" className="form-done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                <svg viewBox="0 0 80 80" className="check">
                                    <motion.circle cx="40" cy="40" r="36" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
                                    <motion.path d="M24 41 L35 52 L57 29" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.6 }} />
                                </svg>
                                <h3>{done.mobile ? '문자 앱을 열었습니다' : '문의 내용이 준비되었습니다'}</h3>
                                <p>{done.mobile
                                    ? '문자 앱에서 전송 버튼만 누르시면 접수됩니다. 앱이 열리지 않았다면 아래 내용을 복사해 보내주세요.'
                                    : <>{done.copied ? '문의 내용이 클립보드에 복사되었습니다. ' : ''}아래 내용을 <b>{PHONE}</b> 으로 문자 보내주시거나 바로 전화 주세요.</>}
                                </p>
                                <pre>{done.text}</pre>
                                <div className="done-actions">
                                    <button className="btn btn-ghost" onClick={() => navigator.clipboard?.writeText(done.text)}><Copy size={16} /> 복사</button>
                                    <a className="btn btn-gold" href={`tel:${PHONE_RAW}`}><Phone size={16} /> 전화하기</a>
                                    <button className="btn btn-ghost" onClick={() => { setDone(null); setF(empty); }}>새로 작성</button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Reveal>
            </div>
        </section>
    );
};

export default Contact;
