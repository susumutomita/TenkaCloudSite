import { mountLab } from "./app.js?v=45203f7802";
import { CONCEPTS } from "./concepts.js?v=45203f7802";
import { EPISODES } from "./episodes/index.js?v=45203f7802";
import { SEASON } from "./season.js?v=45203f7802";
import { openStore } from "./store.js?v=45203f7802";

// localStorage は、設定によっては読むだけで例外になる。openStore の中で扱えるように包む。
const storage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
};

mountLab({ episodes: EPISODES, concepts: CONCEPTS, season: SEASON, store: openStore(storage) });
