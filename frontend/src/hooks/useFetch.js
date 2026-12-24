import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let stale = false;
    setState((s) => ({ ...s, loading: true }));
    fn().then((data) => !stale && setState({ data, loading: false }))
      .catch((e) => { toast.error(e.message); if (!stale) setState({ data: null, loading: false }); });
    return () => { stale = true; };
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}
