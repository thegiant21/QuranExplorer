import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { toggle, fetchData } from "./helpers";
const key = "@ayat/favorites/v1";

export function useFavorites() {
  const [ids, setIds] = useState([]);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const saved = JSON.parse((await AsyncStorage.getItem(key)) ?? "[]");
        if (
          !Array.isArray(saved) ||
          !saved.every((n) => Number.isInteger(n) && n >= 1 && n <= 114)
        )
          throw Error();
        if (active) {
          setIds([...new Set(saved)]);
          setReady(true);
        }
      } catch {
        if (active)
          Alert.alert("تعذّرت قراءة المفضلة", "الحفظ متوقف لحماية قائمتك.", [
            { text: "إغلاق" },
            { text: "إعادة المحاولة", onPress: () => setAttempt((x) => x + 1) },
          ]);
      }
    }
    restore();
    return () => {
      active = false;
    };
  }, [attempt]);
  async function change(id) {
    if (!ready || busy.current) return;
    busy.current = true;
    const next = toggle(ids, id);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      setIds(next);
    } catch {
      Alert.alert("تعذّر حفظ التغيير", "حاول مرة أخرى.");
    } finally {
      busy.current = false;
    }
  }
  return { ids, ready, change };
}

export function useQuran(id) {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    setState({ loading: true });
    fetchData(id, controller.signal)
      .then((data) => {
        if (active) setState({ data });
      })
      .catch(() => {
        if (active) setState({ error: true });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [id, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

const modeKey = "@ayat/theme/v1";
export function useAppearance() {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(modeKey)
      .then((value) => {
        if (active) setDark(value === "dark");
      })
      .catch(() => {
        if (active) Alert.alert("تعذّر استرجاع وضع العرض");
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  async function switchMode() {
    if (!ready || busy.current) return;
    busy.current = true;
    setDark(!dark);
    try {
      await AsyncStorage.setItem(modeKey, dark ? "light" : "dark");
    } catch {
      Alert.alert("تغيّر وضع العرض، لكن تعذّر حفظه للمرة القادمة.");
    } finally {
      busy.current = false;
    }
  }
  return { dark, ready, switchMode };
}

import { createProgress } from "./progress";
export const progress = createProgress(AsyncStorage, () =>
  Alert.alert(
    "تعذّر الوصول إلى موضع القراءة",
    "قد لا يُحفظ آخر موضع على الجهاز.",
  ),
);
