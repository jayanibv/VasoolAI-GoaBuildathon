import { useEffect, useState } from "react";
import { today, shift } from "../lib/msmedEngine";

export function useReportingDay() {
  const [day, setDay] = useState(today);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const current = today();
      setDay(current);
      const midnight = Date.parse(shift(current, 1) + "T00:00:00+05:30");
      timer = setTimeout(refresh, Math.max(1, midnight - Date.now()));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return day;
}
