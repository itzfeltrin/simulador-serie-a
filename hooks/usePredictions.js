'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const DEBOUNCE_MS = 5000;

function parseKey(key) {
  const [round, home, away] = key.split(':');
  return { round: Number(round), home, away };
}

function sendPrediction(key, entry) {
  const { round, home, away } = parseKey(key);
  fetch('/api/predictions', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      round,
      home,
      away,
      homeGoals: entry.homeGoals,
      awayGoals: entry.awayGoals,
    }),
  }).catch(() => {});
}

// Substitui o antigo localStorage: estado local otimista + persistência via
// PUT /api/predictions (por usuário logado). `initialPredictions` vem do server
// component (app/page.jsx), já carregado do banco, sem round-trip extra no load.
// O envio pra API é debounced por partida (5s parado de digitar) pra não
// disparar uma requisição a cada tecla.
export function usePredictions(initialPredictions) {
  const [predictions, setPredictions] = useState(initialPredictions || {});
  const timers = useRef({});

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      Object.values(activeTimers).forEach(clearTimeout);
    };
  }, []);

  const setPrediction = useCallback((key, field, value) => {
    setPredictions((prev) => {
      const next = { ...prev, [key]: { ...prev[key], [field]: value } };

      clearTimeout(timers.current[key]);
      timers.current[key] = setTimeout(() => {
        delete timers.current[key];
        sendPrediction(key, next[key]);
      }, DEBOUNCE_MS);

      return next;
    });
  }, []);

  return { predictions, setPrediction };
}
