import type { HistoryDraft, HistoryItem } from "./history";

function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("canto-history", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("items", { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("items", mode);
      tx.onabort = () => reject(tx.error);
      const request = run(tx.objectStore("items"));
      tx.oncomplete = () => resolve(request.result);
      db.close();
    };
  });
}

export async function saveLocal(draft: HistoryDraft, audio?: File) {
  const hash = async (bytes: ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))).join("-");
  const fingerprint = audio ? await hash(await audio.arrayBuffer()) : "";
  const id = await hash(new TextEncoder().encode(JSON.stringify([draft, fingerprint])).buffer);
  const item: HistoryItem = { ...draft, id, createdAt: new Date().toISOString(), audioUrl: null, audioName: audio?.name ?? null, localAudio: audio };
  await transaction("readwrite", store => store.put(item));
}

export async function listLocal(): Promise<HistoryItem[]> {
  const rows = await transaction<HistoryItem[]>("readonly", store => store.getAll());
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const deleteLocal = (id: string) => transaction("readwrite", store => store.delete(id));
