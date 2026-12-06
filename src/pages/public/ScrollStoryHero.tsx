import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../../content/assets';

export function ScrollStoryHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const travel = section.offsetHeight - window.innerHeight;
        const progress = travel > 0
          ? Math.min(1, Math.max(0, -rect.top / travel))
          : 0;
        document.body.classList.toggle('avan-hero-active', progress < .99);
        section.style.setProperty('--story-progress', String(progress));
        section.style.setProperty('--story-shift', `${progress * 10}vw`);
        section.style.setProperty('--story-watch-y', `${progress * -1.5}%`);
        section.style.setProperty('--story-watch-scale', String(.77 + progress * .36));
        section.style.setProperty('--story-watch-rotate', `${progress * -5}deg`);
        section.style.setProperty('--story-copy-y', `${progress * -42}px`);
        section.style.setProperty('--story-copy-opacity', String(Math.max(0, 1 - Math.max(0, progress - .23) * 2.2)));
        section.style.setProperty('--story-glow-scale', String(1 + progress * .5));
        section.style.setProperty('--story-orbit-scale', String(1 + progress * .16));
        section.style.setProperty('--story-detail-opacity', String(Math.min(1, Math.max(0, (progress - .38) * 5))));
        section.style.setProperty('--story-detail-y', `${(1 - progress) * 25}px`);
        section.style.setProperty('--story-mobile-y', `${progress * -4}%`);
      });
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      document.body.classList.remove('avan-hero-active');
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section ref={sectionRef} className="avan-scroll-story" aria-label="معرفی کالکشن آوان">
      <div className="avan-story-stage">
        <div className="avan-story-grain" />
        <div className="avan-story-orbit avan-orbit-one" />
        <div className="avan-story-orbit avan-orbit-two" />

        <div className="avan-story-topline">
          <span>AVAN <i> / </i> WATCH BOUTIQUE</span>
          <span className="avan-story-edition">TIMELESS COLLECTION · 2026</span>
        </div>

        <div className="avan-story-copy">
          <span className="avan-story-kicker"><b /> انتخابی فراتر از زمان</span>
          <h1>زمان،<br /><em>امضای</em> شماست.</h1>
          <p>ظرافتی که دیده می‌شود؛ مهندسی‌ای که احساس می‌شود.</p>
          <Link to="/catalog" className="avan-story-cta">
            کشف کالکشن <span aria-hidden="true">↗</span>
          </Link>
          <div className="avan-story-index"><strong>01</strong><span /> 03</div>
        </div>

        <div className="avan-story-watch-wrap">
          <div className="avan-story-watch-glow" />
          <img
            className="avan-story-watch"
            src={ASSETS.scrollHero}
            alt="ساعت لوکس رولکس سابمارینر با ترکیب استیل و طلایی"
            fetchPriority="high"
          />
          <span className="avan-watch-caption">THE ART OF PRECISION</span>
        </div>

        <div className="avan-story-detail avan-detail-left">
          <span>01 / CRAFT</span>
          <strong>جزئیات،<br />تعریف تازه‌ای از کمال</strong>
        </div>
        <div className="avan-story-detail avan-detail-right">
          <span>02 / HERITAGE</span>
          <strong>میراثی برای<br />نسل‌های ماندگار</strong>
        </div>

        <div className="avan-story-bottom">
          <span>BUILT TO BE REMEMBERED</span>
          <span className="avan-scroll-cue"><i /> برای کشف بیشتر اسکرول کنید</span>
          <span>TEHRAN · AVAN</span>
        </div>
        <div className="avan-story-progress"><span /></div>
      </div>
    </section>
  );
}
