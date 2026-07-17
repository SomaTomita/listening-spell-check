import styled from '@emotion/styled';
import { Box, Button, Chip, Paper, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import type { BlankResult } from '../../lib/gradePassage';
import type { SentenceLine, SentencePassage } from '../../lib/sentenceTypes';
import { CountdownScreen, GuardOverlay, ResultOverlay } from '../practice/Overlays';
import { useSentencePractice } from './useSentencePractice';

const Card = styled(Paper)`
  padding: 20px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.02));
`;

const PageWrap = styled('div')`
  position: relative;
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const TOKEN_SPLIT = /(\{\{\d+\}\})/g;
const TOKEN = /^\{\{(\d+)\}\}$/;

type GapProps = {
  n: number;
  value: string;
  result: BlankResult | undefined;
  graded: boolean;
  onChange: (n: number, value: string) => void;
  onEnter: () => void;
  onNext: () => void;
};

/** One inline gap: a small text field that turns green/red after grading. */
function Gap({ n, value, result, graded, onChange, onEnter, onNext }: GapProps) {
  const wrong = graded && result ? !result.correct : false;
  return (
    <TextField
      size='small'
      variant='standard'
      value={value}
      disabled={graded}
      error={wrong}
      helperText={wrong ? result?.answer : undefined}
      onChange={(e) => onChange(n, e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.metaKey) {
          e.preventDefault();
          e.stopPropagation();
          onNext();
          return;
        }
        if (e.key === 'Enter') onEnter();
      }}
      inputProps={{ 'aria-label': `Blank ${n}`, 'aria-keyshortcuts': 'Enter' }}
      sx={{
        width: 150,
        mx: 0.5,
        verticalAlign: 'baseline',
        '& .MuiInputBase-input': { textAlign: 'center', py: 0.25 },
        ...(graded &&
          result?.correct && {
            '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#4ade80' },
          }),
      }}
    />
  );
}

type LineProps = {
  line: SentenceLine;
  passage: SentencePassage;
  gapProps: Omit<GapProps, 'n' | 'value' | 'result'>;
  inputs: Record<number, string>;
  results: BlankResult[] | null;
};

/** Render one spoken line, replacing {{n}} tokens with inline gap fields. */
function PassageLine({ line, passage, gapProps, inputs, results }: LineProps) {
  const speakerName = passage.speakers[line.speaker];
  const showSpeaker = passage.section === 1 && !!speakerName;
  return (
    <Typography component='div' sx={{ lineHeight: 2.2 }}>
      {showSpeaker && (
        <Typography component='span' sx={{ fontWeight: 700, opacity: 0.8, mr: 1 }}>
          {speakerName}:
        </Typography>
      )}
      {line.text.split(TOKEN_SPLIT).map((part, i) => {
        const m = part.match(TOKEN);
        if (!m) return <span key={i}>{part}</span>;
        const n = Number(m[1]);
        return (
          <Gap key={i} n={n} value={inputs[n] ?? ''} result={results?.find((r) => r.n === n)} {...gapProps} />
        );
      })}
    </Typography>
  );
}

/**
 * Sentence practice screen: one IELTS Section 1 / Section 4 style passage is
 * played once; the learner fills the gaps and grades all blanks with Enter.
 */
export default function SentencePracticePage() {
  const { state, setInput, start, grade, next, canStart } = useSentencePractice();
  const { current, index, total, countdown, inputs, results, played, loadError } = state;

  const [guardMsg, setGuardMsg] = useState<string | null>(null);
  const flashGuard = (msg: string) => {
    setGuardMsg(msg);
    window.setTimeout(() => setGuardMsg(null), 1400);
  };

  const canGoNext = played && results !== null;
  const handleNext = () => {
    if (!canGoNext) {
      flashGuard('Press Enter to grade first');
      return;
    }
    next();
  };
  const handleGrade = () => {
    if (!played) {
      flashGuard('Play the passage first');
      return;
    }
    if (results === null) void grade();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        start();
        return;
      }
      if (e.metaKey && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (loadError) {
    return (
      <Typography align='center' sx={{ py: 6, opacity: 0.8 }}>
        Sentence data is not available (assets/sentences/sentences.json). Word practice still works from Home.
      </Typography>
    );
  }
  if (!current) {
    return (
      <Typography align='center' sx={{ py: 6, opacity: 0.7 }}>
        Loading passages…
      </Typography>
    );
  }

  const correctCount = results?.filter((r) => r.correct).length ?? 0;
  const allCorrect = results !== null && correctCount === results.length;
  const missedSummary = results
    ?.filter((r) => !r.correct)
    .map((r) => `${r.n}: ${r.answer}`)
    .join(' · ');

  return (
    <PageWrap>
      <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between'>
        <Box>
          <Typography variant='h6'>{current.title}</Typography>
          <Typography variant='body2' sx={{ opacity: 0.7 }}>
            {current.context}
          </Typography>
        </Box>
        <Chip label={`Passage ${(index % Math.max(total, 1)) + 1} / ${total}`} variant='outlined' size='small' />
      </Stack>

      <Typography variant='body2' sx={{ opacity: 0.85 }}>
        {current.instructions}
      </Typography>
      <Typography variant='caption' sx={{ opacity: 0.65 }}>
        The passage plays only once. Enter grades all blanks, ⌘ + Enter moves to the next passage.
      </Typography>

      <Card elevation={0}>
        <Stack direction='row' spacing={1.5} sx={{ mb: 2 }}>
          <Tooltip title='Cmd+R'>
            <span>
              <Button
                variant='contained'
                onClick={() => {
                  if (played) {
                    flashGuard('This passage plays only once');
                  } else {
                    start();
                  }
                }}
                disabled={!canStart}>
                Play
              </Button>
            </span>
          </Tooltip>
          <Button variant='outlined' onClick={handleGrade} disabled={results !== null}>
            Grade
          </Button>
        </Stack>

        <Stack spacing={1}>
          {current.lines.map((line, i) => (
            <PassageLine
              key={i}
              line={line}
              passage={current}
              inputs={inputs}
              results={results}
              gapProps={{ graded: results !== null, onChange: setInput, onEnter: handleGrade, onNext: handleNext }}
            />
          ))}
        </Stack>
      </Card>

      {results !== null && (
        <ResultOverlay
          correct={allCorrect}
          answer={allCorrect ? `${correctCount} / ${results.length}` : `${correctCount} / ${results.length} — ${missedSummary}`}
        />
      )}
      {guardMsg && <GuardOverlay message={guardMsg} />}
      {countdown !== null && <CountdownScreen value={countdown} />}
    </PageWrap>
  );
}
