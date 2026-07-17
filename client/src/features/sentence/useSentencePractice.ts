import { useCallback, useEffect, useRef, useState } from 'react';
import { getSentences, postResult, ttsUrl } from '../../lib/api';
import { gradePassage, type BlankResult } from '../../lib/gradePassage';
import { toUtterance } from '../../lib/sentenceAudio';
import type { SentencePassage } from '../../lib/sentenceTypes';
import { getSettings } from '../../lib/storage';

/**
 * Hook encapsulating the sentence practice flow: load passages, countdown,
 * one-shot TTS playback of the whole passage, per-blank grading, progression.
 * Mirrors usePractice; only blanks with a wordRef are recorded in stats.
 */
export function useSentencePractice() {
  const [passages, setPassages] = useState<SentencePassage[]>([]);
  const [index, setIndex] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [results, setResults] = useState<BlankResult[] | null>(null);
  const [played, setPlayed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const playedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    getSentences()
      .then((d) => {
        if (alive) setPassages(d.sets.flatMap((s) => s.passages));
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const current = passages.length ? passages[index % passages.length] : null;
  const canStart = !!current && !busy;

  const setInput = useCallback((n: number, value: string) => {
    setInputs((prev) => ({ ...prev, [n]: value }));
  }, []);

  const start = useCallback(() => {
    if (!current || busy || playedRef.current) return;
    setBusy(true);
    setResults(null);
    setCountdown(3);
    let n = 3;
    const id = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(id);
        setCountdown(null);
        // Play the whole passage exactly once
        const settings = getSettings();
        const a = new Audio(ttsUrl(toUtterance(current), settings.voice));
        a.volume = Math.max(0, Math.min(1, settings.volume));
        audioRef.current = a;
        if (!playedRef.current) {
          playedRef.current = true;
          setPlayed(true);
          a.play().catch(() => {});
        }
        setBusy(false);
      } else {
        setCountdown(n);
      }
    }, 1000);
  }, [current, busy]);

  const grade = useCallback(async () => {
    if (!current || results) return;
    const graded = gradePassage(current, inputs);
    setResults(graded);
    try {
      // Record only blanks backed by a words.json headword; free numbers/names
      // must not pollute the mistakes table or the single-word picker weights.
      await Promise.all(
        graded.filter((r) => r.wordRef !== null).map((r) => postResult(r.wordRef as string, r.correct)),
      );
    } catch {
      // Stats are best-effort; grading feedback already shown.
    }
  }, [current, inputs, results]);

  const next = useCallback(() => {
    setResults(null);
    setInputs({});
    playedRef.current = false;
    setPlayed(false);
    setIndex((i) => (passages.length ? (i + 1) % passages.length : 0));
  }, [passages.length]);

  return {
    state: { current, index, total: passages.length, countdown, inputs, results, played, loadError },
    setInput,
    start,
    grade,
    next,
    canStart,
  };
}
