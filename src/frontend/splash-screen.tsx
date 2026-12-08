"use client";
import Image from "next/image";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function SplashScreen() {
  return (
    <div
      className="splash-stage"
      role="status"
      aria-live="polite"
      aria-label="Menyiapkan YONK JAYA"
    >
      <div className="splash-card glass">
        <div className="splash-brand">
          <span className="splash-mark" aria-hidden="true">
            YJ
          </span>
          <span>YONK JAYA</span>
        </div>
        <div className="splash-art">
          <Image
            src="/hero-dashboard.png"
            alt=""
            width={512}
            height={512}
            sizes="(max-width: 600px) 70vw, 300px"
            priority
          />
          <span className="splash-lens" aria-hidden="true" />
          <span className="splash-droplet" aria-hidden="true" />
        </div>
        <strong className="splash-title">Ruang kerja bengkel Anda.</strong>
        <p>Membuka YONK JAYA…</p>
        <div className="splash-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}

/** The server and hydration snapshot agree; no artificial loading timeout. */
export function StartupSplash() {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  return (
    <>
      <div
        className={`startup-splash${ready ? " is-ready" : ""}`}
        aria-hidden="true"
      >
        <SplashScreen />
      </div>
      <noscript>
        <style>{".startup-splash { display: none; }"}</style>
      </noscript>
    </>
  );
}
