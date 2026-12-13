import { useEffect, useRef, useState } from 'react';

export const RECORD_SECONDS = 60;

export function useRecorder(onFinish: () => void) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef(0);
  const alive = useRef(true);
  const address = useRef<string | null>(null);

  const stop = () => {
    window.clearInterval(timer.current);
    if (recorder.current?.state === 'recording') recorder.current.stop();
    setRunning(false);
    onFinish();
  };

  const start = async () => {
    setElapsed(0);
    setUrl(null);
    setRunning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) return stream.getTracks().forEach((track) => track.stop());
      const chunks: Blob[] = [];
      const active = new MediaRecorder(stream);
      active.ondataavailable = (event) => chunks.push(event.data);
      active.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (!alive.current) return;
        if (address.current) URL.revokeObjectURL(address.current);
        address.current = URL.createObjectURL(new Blob(chunks, { type: active.mimeType }));
        setUrl(address.current);
      };
      active.start();
      recorder.current = active;
      setBlocked(false);
    } catch {
      setBlocked(true);
    }
    const startedAt = Date.now();
    timer.current = window.setInterval(() => {
      const seconds = Math.min(RECORD_SECONDS, Math.floor((Date.now() - startedAt) / 1000));
      setElapsed(seconds);
      if (seconds < RECORD_SECONDS) return;
      window.clearInterval(timer.current);
      if (recorder.current?.state === 'recording') recorder.current.stop();
      setRunning(false);
      onFinish();
    }, 500);
  };

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.clearInterval(timer.current);
      if (recorder.current?.state === 'recording') recorder.current.stop();
      if (address.current) URL.revokeObjectURL(address.current);
    };
  }, []);

  return { elapsed, running, url, blocked, start, stop };
}
