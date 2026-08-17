import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'serie-a-simulador:predictions';

function loadPredictions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function usePredictions() {
  const [predictions, setPredictions] = useState(loadPredictions);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(predictions));
  }, [predictions]);

  const setPrediction = useCallback((key, field, value) => {
    setPredictions((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  }, []);

  return { predictions, setPrediction };
}
