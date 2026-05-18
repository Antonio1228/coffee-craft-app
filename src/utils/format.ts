export const formatMinutes = (minutes: number): string => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remain = minutes % 60;
    if (remain === 0) return `${hours} 小時`;
    return `${hours} 小時 ${remain} 分`;
  }
  return `${minutes} 分`;
};

export const formatTimer = (seconds: number): string => {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export const getMethodIcon = (method: string): string => {
  const icons: Record<string, string> = {
    手沖: "☕",
    浸泡: "🫗",
    義式: "⚡",
    奶咖: "🥛",
  };
  return icons[method] ?? "☕";
};

export const getLevelColor = (level: string): string => {
  const colors: Record<string, string> = {
    新手: "#4caf50",
    中階: "#ff9800",
    進階: "#f44336",
  };
  return colors[level] ?? "#999";
};
