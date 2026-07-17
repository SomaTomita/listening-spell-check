import { Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { getMistakes, getMotivation, getWords } from '../../lib/api';
import { topMisses, type MissRow } from '../../lib/history';
import type { MotivationStats } from '../../lib/types';

type Props = { onStart: () => void; onStartSentence: () => void };

const TOP_N = 5;

function formatDate(ts?: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleDateString();
  } catch {
    return '';
  }
}

/**
 * Home screen: a read-only summary of practice history (today / streak / week
 * and the most-missed words) plus the entry point into practice.
 */
export default function HomePage({ onStart, onStartSentence }: Props) {
  const [motivation, setMotivation] = useState<MotivationStats | null>(null);
  const [misses, setMisses] = useState<MissRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([getMotivation(), getMistakes(), getWords()])
      .then(([m, mistakes, words]) => {
        if (!alive) return;
        setMotivation(m);
        setMisses(topMisses(mistakes, words, TOP_N));
      })
      .catch((e) => console.error('Failed to load history', e))
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const hasActivity = !!motivation && (motivation.todayCount > 0 || motivation.weekTotal > 0 || misses.length > 0);

  return (
    <Stack spacing={3} alignItems='center' sx={{ py: 6 }}>
      <Typography variant='h4' align='center'>
        IELTS Listening - Spelling Practice
      </Typography>

      {loaded && hasActivity && motivation && (
        <Stack spacing={2} sx={{ width: '100%', maxWidth: 420 }}>
          <Stack direction='row' spacing={1} justifyContent='center' flexWrap='wrap' useFlexGap>
            <Chip label={`Today ${motivation.todayCount}`} color='primary' variant='outlined' />
            <Chip label={`🔥 ${motivation.streakDays}-day streak`} color='secondary' variant='outlined' />
            <Chip label={`This week ${motivation.weekTotal}`} variant='outlined' />
          </Stack>

          {misses.length > 0 && (
            <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid rgba(255,255,255,0.08)' }}>
              <Typography variant='subtitle2' sx={{ mb: 1.5, opacity: 0.8 }}>
                Often missed
              </Typography>
              <Stack divider={<Divider flexItem sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />} spacing={1}>
                {misses.map((r) => (
                  <Stack key={r.en} direction='row' alignItems='baseline' justifyContent='space-between' spacing={2}>
                    <Box>
                      <Typography component='span'>{r.en}</Typography>
                      {r.ja && (
                        <Typography component='span' variant='body2' sx={{ ml: 1, opacity: 0.7 }}>
                          {r.ja}
                        </Typography>
                      )}
                      <Typography variant='caption' sx={{ display: 'block', opacity: 0.55 }}>
                        seen {r.seen}× · {formatDate(r.lastTs)}
                      </Typography>
                    </Box>
                    <Typography color='error' sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                      ×{r.misses}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          )}
        </Stack>
      )}

      {loaded && !hasActivity && (
        <Typography variant='body2' align='center' sx={{ opacity: 0.7 }}>
          No history yet — start with your first word!
        </Typography>
      )}

      <Stack direction='row' spacing={2}>
        <Button variant='contained' size='large' onClick={onStart}>
          Start practice
        </Button>
        <Button variant='outlined' size='large' onClick={onStartSentence}>
          Sentence practice (Section 1 & 4)
        </Button>
      </Stack>
    </Stack>
  );
}
