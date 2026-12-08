import { create } from "zustand";

const useLangStore = create(() => ({
  lang: "en",
}));

export const pickValue = (_lang, obj, key) => obj?.[key] || "";

export const usePick = () => {
  return (obj, key) => obj?.[key] || "";
};

export default useLangStore;
