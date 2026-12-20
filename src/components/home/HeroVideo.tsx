"use client";

import { useVideoPlayback } from "./useVideoPlayback";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { subscribeToSettings, SettingsData } from "@/lib/firestore/settings";
import { optimizedMediaUrl } from "@/lib/optimized-media";
import { mediaVariant } from "@/lib/media-upload-client";

interface HeroVideoProps {
  initialData?: SettingsData | null;
}

export default function HeroVideo({ initialData }: HeroVideoProps) {
  const [settings, setSettings] = useState<SettingsData | null>(initialData ?? null);
  const [muted, setMuted] = useState(true);
  const { play, playBlocked, setPlayBlocked } = useVideoPlayback();
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewRef = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [automaticPlayback, setAutomaticPlayback] = useState(true);
  const allowPlayback = useRef(true);
  const manualPlayback = useRef(false);

  useEffect(() => {
    const unsubscribe = subscribeToSettings((data) => {
      setSettings(data);
    });
    return () => unsubscribe();
  }, []);

  const desktopUrl = settings?.heroDesktopMedia ? mediaVariant(settings.heroDesktopMedia, "desktop").url : optimizedMediaUrl(settings?.heroDesktopVideoUrl);
  const mobileUrl = settings?.heroMobileMedia ? mediaVariant(settings.heroMobileMedia, "mobile").url
    : settings?.heroMobileVideoUrl ? optimizedMediaUrl(settings.heroMobileVideoUrl)
    : settings?.heroDesktopMedia ? mediaVariant(settings.heroDesktopMedia, "mobile").url : desktopUrl;
  const desktopPoster = settings?.heroDesktopMedia?.posterUrlDesktop || optimizedMediaUrl(settings?.heroDesktopPosterUrl);
  const mobilePoster = settings?.heroMobileMedia?.posterUrlMobile || optimizedMediaUrl(settings?.heroMobilePosterUrl) || settings?.heroDesktopMedia?.posterUrlMobile;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & {connection?: EventTarget & {saveData?: boolean}}).connection;
    const update = () => {
      allowPlayback.current = !reducedMotion.matches && !connection?.saveData;
      setAutomaticPlayback(allowPlayback.current);
      if (!allowPlayback.current && !manualPlayback.current) {videoRef.current?.pause(); setPlaying(false);}
    };
    update(); reducedMotion.addEventListener("change", update); connection?.addEventListener("change", update);
    return () => {reducedMotion.removeEventListener("change", update); connection?.removeEventListener("change", update);};
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const breakpoint = window.matchMedia("(min-width: 768px)");
    const reload = () => {
      setPlaying(false);
      video.load();
      if (inViewRef.current && !document.hidden && (allowPlayback.current || manualPlayback.current)) play(video);
    };
    breakpoint.addEventListener("change", reload);
    const resume = () => {
      if (!document.hidden && inViewRef.current && (allowPlayback.current || manualPlayback.current)) play(video);
      else video.pause();
    };
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      inViewRef.current = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      resume();
    }, {threshold: [0, 0.15]}) : null;
    if (observer) observer.observe(video);
    else resume();
    document.addEventListener("visibilitychange", resume);
    return () => {
      breakpoint.removeEventListener("change", reload);
      document.removeEventListener("visibilitychange", resume);
      observer?.disconnect();
    };
  }, [desktopUrl, mobileUrl, automaticPlayback, play]);

  const title = settings?.heroTitle || "";
  const subtitle = settings?.heroSubtitle || "";
  const description = settings?.heroDescription || "";
  const buttons = settings?.heroButtons || [];
  const offerBadgeText = settings?.heroOfferBadgeText || "";

  if (!settings) {
    return (
      <section
        className="relative w-full overflow-hidden bg-primary-darker flex items-center justify-center"
        style={{ height: "100dvh" }}
      >
        <div className="animate-pulse text-white/50">جاري التحميل...</div>
      </section>
    );
  }

  return (
    <section
      className="relative w-full overflow-hidden bg-primary-darker"
      style={{ height: "100dvh" }}
    >
      {/* A single player lets the browser fetch only the matching source.
          Keep the responsive cover visible until the first playable frame. */}
      {!playing && (desktopPoster || mobilePoster) && (
        <picture>
          <source media="(min-width: 768px)" srcSet={desktopPoster || mobilePoster} />
          <img src={mobilePoster || desktopPoster} alt="" fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover" />
        </picture>
      )}
      {(desktopUrl || mobileUrl) && (
        <video
          ref={videoRef}
          key={`${desktopUrl}|${mobileUrl}`}
          aria-label="فيديو تعريفي بأكسيس ديزاين ستوديو"
          className={`absolute inset-0 w-full h-full object-cover ${playing ? "opacity-100" : "opacity-0"}`}
          autoPlay={automaticPlayback}
          muted={muted}
          loop
          playsInline
          preload={automaticPlayback ? "auto" : "none"}
          onPlaying={() => { setPlayBlocked(false); setPlaying(true); }}
          onError={() => setPlayBlocked(true)}
          onPause={() => setPlaying(false)}
          onLoadedData={(event) => {
            if (inViewRef.current && !document.hidden && (allowPlayback.current || manualPlayback.current)) play(event.currentTarget);
          }}
        >
          <source media="(min-width: 768px)" src={desktopUrl || mobileUrl} type="video/mp4" />
          <source src={mobileUrl || desktopUrl} type="video/mp4" />
        </video>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-primary-darker/90 via-primary-darker/30 to-primary-darker/60 pointer-events-none" />

      {/* شريط "عرض حالي" */}
      {offerBadgeText && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div
            className="bg-primary text-white text-xs md:text-sm font-bold py-4 px-2.5 rounded-l-xl shadow-[0_0_20px_rgba(74,98,214,0.5)] border-l-4 border-white/30 tracking-widest"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            {offerBadgeText}
          </div>
        </div>
      )}

      {/* المحتوى النصي */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          {title && (
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 drop-shadow-lg">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="text-lg md:text-2xl text-white/90 mb-2 drop-shadow-md max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
          {description && (
            <p className="text-base md:text-lg text-white/70 mb-8 max-w-xl mx-auto">
              {description}
            </p>
          )}

          {buttons.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {buttons.map((button) =>
                button.style === "primary" ? (
                  <Link
                    key={button.id}
                    href={button.link}
                    className="bg-primary hover:bg-primary-dark text-white px-8 py-3.5 rounded-full font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/30"
                  >
                    {button.text}
                  </Link>
                ) : (
                  <Link
                    key={button.id}
                    href={button.link}
                    className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3.5 rounded-full font-semibold text-lg transition-all duration-300 hover:scale-105"
                  >
                    {button.text}
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {!playing && (!automaticPlayback || playBlocked) && (desktopUrl || mobileUrl) && <button type="button" aria-label="تشغيل الفيديو" className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 rounded-full bg-black/70 text-white px-5 py-3 border border-white/40" onClick={() => {manualPlayback.current = true; if (videoRef.current) play(videoRef.current);}}>تشغيل الفيديو</button>}

      {/* زرار الصوت */}
      {(desktopUrl || mobileUrl) && (
        <button
          onClick={() => {
            const video = videoRef.current;
            if (video) {
              manualPlayback.current = true;
              video.muted = !muted;
              play(video);
            }
            setMuted((m) => !m);
          }}
          className="absolute bottom-24 left-8 z-20 flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white px-4 py-3 rounded-full transition-all duration-300 hover:scale-105 border border-white/30 shadow-lg"
          aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
        >
          {muted ? (
            <>
              <svg className="w-6 h-6 md:w-7 md:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
              <span className="text-sm font-medium hidden md:inline">تشغيل الصوت</span>
            </>
          ) : (
            <>
              <svg className="w-6 h-6 md:w-7 md:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span className="text-sm font-medium hidden md:inline">كتم الصوت</span>
            </>
          )}
        </button>
      )}

      {/* سهم التمرير */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce pointer-events-auto">
        <Link href="#offers" className="flex flex-col items-center gap-2 text-white/60 hover:text-white transition-colors">
          <span className="text-xs font-medium">اكتشف المزيد</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
