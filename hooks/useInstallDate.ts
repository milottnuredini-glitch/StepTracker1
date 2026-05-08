import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const INSTALL_DATE_KEY = "app_install_date_v1";

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export function useInstallDate() {
  const [installDate, setInstallDate] = useState<string | null>(null);
  const [daysSinceInstall, setDaysSinceInstall] = useState(0);

  useEffect(() => {
    async function init() {
      try {
        let stored = await AsyncStorage.getItem(INSTALL_DATE_KEY);
        if (!stored) {
          stored = todayDateString();
          await AsyncStorage.setItem(INSTALL_DATE_KEY, stored);
        }
        setInstallDate(stored);
        const install = new Date(stored + "T12:00:00");
        const now = new Date();
        const diff = Math.floor(
          (now.getTime() - install.getTime()) / (1000 * 60 * 60 * 24)
        );
        setDaysSinceInstall(diff);
      } catch {}
    }
    init();
  }, []);

  return { installDate, daysSinceInstall };
}
