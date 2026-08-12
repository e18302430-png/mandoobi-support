"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DAMMAM_NEIGHBORHOODS } from "@/lib/neighborhoods";

type Round = {
  id: string;
  worker_name: string;
  vehicle_label: string;
  neighborhood: string;
};

type ViolationAlert = {
  id: string;
  domainLabel: string;
  issueLabel: string;
  severity: string;
  confidence: number;
  createdAt: string;
};

const CAPTURE_INTERVAL_MS = 4000;
const ALERT_DISPLAY_MS = 2600;

export default function WorkerPage() {
  const [workerName, setWorkerName] = useState("");
  const [vehicleLabel, setVehicleLabel] = useState("DMM-14");
  const [neighborhood, setNeighborhood] = useState<string>(DAMMAM_NEIGHBORHOODS[0]);

  const [round, setRound] = useState<Round | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [framesCaptured, setFramesCaptured] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [alert, setAlert] = useState<ViolationAlert | null>(null);
  const [feed, setFeed] = useState<ViolationAlert[]>([]);
  const [starting, setStarting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const busyRef = useRef(false);
  const positionRef = useRef<{ lat: number; lng: number } | null>(null);
  const alertTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playAlertTone = useCallback(() => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // audio is a nice-to-have; ignore failures (autoplay policy, etc.)
    }
  }, []);

  const captureFrame = useCallback((): { base64: string; mediaType: "image/jpeg" } | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    return { base64: dataUrl.split(",")[1], mediaType: "image/jpeg" };
  }, []);

  const runCaptureTick = useCallback(async () => {
    if (busyRef.current || !round) return;
    const frame = captureFrame();
    if (!frame) return;
    busyRef.current = true;
    setScanning(true);
    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roundId: round.id,
          image: frame.base64,
          mediaType: frame.mediaType,
          lat: positionRef.current?.lat ?? null,
          lng: positionRef.current?.lng ?? null,
        }),
      });
      const data = await res.json();
      setFramesCaptured((n) => n + 1);
      if (data.violation && data.report) {
        const item: ViolationAlert = {
          id: data.report.id,
          domainLabel: data.report.domain_label,
          issueLabel: data.report.issue_label,
          severity: data.report.severity,
          confidence: data.report.confidence,
          createdAt: data.report.created_at,
        };
        setAlert(item);
        setFeed((f) => [item, ...f].slice(0, 30));
        playAlertTone();
        if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = setTimeout(() => setAlert(null), ALERT_DISPLAY_MS);
      }
    } catch {
      // transient network error — next tick will retry
    } finally {
      busyRef.current = false;
      setScanning(false);
    }
  }, [round, captureFrame, playAlertTone]);

  const startRound = useCallback(async () => {
    if (!workerName.trim()) {
      setCameraError("الرجاء إدخال اسم العامل");
      return;
    }
    setStarting(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      if ("geolocation" in navigator) {
        navigator.geolocation.watchPosition(
          (pos) => {
            positionRef.current = {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            };
          },
          () => {
            positionRef.current = null;
          },
          { enableHighAccuracy: true }
        );
      }

      const res = await fetch("/api/rounds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerName, vehicleLabel, neighborhood }),
      });
      if (!res.ok) throw new Error("failed to start round");
      const data = await res.json();
      setRound(data.round);
      setFramesCaptured(0);
      setFeed([]);
    } catch (err) {
      console.error(err);
      setCameraError(
        "تعذر تشغيل الكاميرا. تأكد من منح صلاحية الوصول للكاميرا في المتصفح."
      );
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    } finally {
      setStarting(false);
    }
  }, [workerName, vehicleLabel, neighborhood]);

  const endRound = useCallback(async () => {
    if (round) {
      await fetch(`/api/rounds/${round.id}`, { method: "PATCH" }).catch(() => {});
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setRound(null);
    setAlert(null);
  }, [round]);

  useEffect(() => {
    if (!round) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(runCaptureTick, CAPTURE_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [round, runCaptureTick]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    };
  }, []);

  return (
    <main className="relative flex flex-1 flex-col bg-nabd-teal-dark">
      {/* Video/canvas are always mounted so the ref exists before the
          camera stream is requested — they only become visible once a
          round is active. */}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`absolute inset-0 h-full w-full object-cover ${
          round ? "" : "hidden"
        }`}
      />
      <canvas ref={canvasRef} className="hidden" />

      {!round && (
        <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl">
            <h1 className="mb-1 text-2xl font-extrabold text-nabd-teal">نَبْض</h1>
            <p className="mb-6 text-sm text-foreground/60">تطبيق العامل الميداني</p>

            <label className="mb-1 block text-sm font-bold text-foreground/70">
              اسم العامل
            </label>
            <input
              value={workerName}
              onChange={(e) => setWorkerName(e.target.value)}
              placeholder="مثال: سعيد المطيري"
              className="mb-4 w-full rounded-lg border border-border px-3 py-2 outline-none focus:border-nabd-teal"
            />

            <label className="mb-1 block text-sm font-bold text-foreground/70">
              رقم المركبة
            </label>
            <input
              value={vehicleLabel}
              onChange={(e) => setVehicleLabel(e.target.value)}
              className="mb-4 w-full rounded-lg border border-border px-3 py-2 outline-none focus:border-nabd-teal"
            />

            <label className="mb-1 block text-sm font-bold text-foreground/70">
              الحي
            </label>
            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="mb-6 w-full rounded-lg border border-border px-3 py-2 outline-none focus:border-nabd-teal"
            >
              {DAMMAM_NEIGHBORHOODS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>

            {cameraError && (
              <p className="mb-4 rounded-lg bg-nabd-red/10 px-3 py-2 text-sm text-nabd-red">
                {cameraError}
              </p>
            )}

            <button
              onClick={startRound}
              disabled={starting}
              className="w-full rounded-lg bg-nabd-teal py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {starting ? "جارٍ التشغيل..." : "ابدأ الجولة"}
            </button>
          </div>
        </div>
      )}

      {round && (
        <div className="relative z-10 flex flex-1 flex-col">
          {/* scanning reticle */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-x-6 top-24 bottom-40 rounded-2xl border-2 border-white/25" />
            {scanning && (
              <div className="nabd-scan-line absolute inset-x-6 top-24 h-1 bg-emerald-400/80 shadow-[0_0_12px_4px_rgba(52,211,153,0.6)]" />
            )}
          </div>

          {/* top bar */}
          <div className="relative z-10 flex items-center justify-between bg-black/40 px-4 py-3 text-white backdrop-blur-sm">
            <div>
              <div className="text-sm font-bold">{round.neighborhood}</div>
              <div className="text-xs text-white/70">
                {round.vehicle_label} · {round.worker_name}
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                جولة نشطة
              </span>
              <span>{framesCaptured} إطار</span>
            </div>
          </div>

          {/* bottom bar */}
          <div className="relative z-10 mt-auto bg-black/40 px-4 py-4 text-white backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between text-xs text-white/80">
              <span>بلاغات هذه الجولة: {feed.length}</span>
              <span>{scanning ? "جارٍ الفحص..." : "رصد تلقائي مستمر"}</span>
            </div>
            {feed.length > 0 && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {feed.slice(0, 8).map((f) => (
                  <div
                    key={f.id}
                    className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-xs"
                  >
                    <div className="font-bold">{f.issueLabel}</div>
                    <div className="text-white/60">{f.severity}</div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={endRound}
              className="w-full rounded-lg bg-nabd-red py-3 font-bold text-white transition hover:opacity-90"
            >
              إنهاء الجولة
            </button>
          </div>

          {/* cinematic violation alert */}
          {alert && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
              <div className="nabd-alert-overlay absolute inset-0 bg-red-900/40" />
              <div className="nabd-alert-border pointer-events-none absolute inset-0" />
              <div className="relative z-10 mx-6 max-w-sm rounded-2xl border-2 border-red-500 bg-black/80 px-6 py-5 text-center text-white shadow-2xl">
                <div className="mb-2 text-4xl">🔴</div>
                <div className="mb-1 text-lg font-extrabold text-red-400">
                  إخلال بلدي مكتشف
                </div>
                <div className="mb-1 text-sm text-white/70">{alert.domainLabel}</div>
                <div className="mb-3 text-xl font-bold">{alert.issueLabel}</div>
                <div className="flex items-center justify-center gap-3 text-xs text-white/80">
                  <span className="rounded-full bg-red-600 px-3 py-1 font-bold">
                    {alert.severity}
                  </span>
                  <span>ثقة {alert.confidence}٪</span>
                </div>
                <div className="mt-3 text-xs text-white/50">
                  رُفع إلى صندوق المشرف
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
