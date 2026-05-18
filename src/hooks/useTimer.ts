import { useCallback, useEffect, useState } from "react";

export const useTimer = () => {
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSec((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const startPause = useCallback(() => setTimerRunning((v) => !v), []);

  const reset = useCallback(() => {
    setTimerRunning(false);
    setTimerSec(0);
  }, []);

  return { timerSec, timerRunning, startPause, reset };
};
