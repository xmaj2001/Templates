const DEFAULT_DB_NAME = "nextjs-template-offline";
const DEFAULT_DB_VERSION = 1;

export const STORE_NAMES = {
  records: "records",
  outbox: "outbox",
} as const;

export type StoreName = (typeof STORE_NAMES)[keyof typeof STORE_NAMES];

export interface OfflineRecord<T = unknown> {
  id: string;
  data: T;
  updatedAt: number;
}

export interface OutboxMutation<TPayload = unknown> {
  id: string;
  action: string;
  payload: TPayload;
  createdAt: number;
}

export function isIndexedDbSupported(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}

export function openAppDatabase(
  dbName = DEFAULT_DB_NAME,
  version = DEFAULT_DB_VERSION,
): Promise<IDBDatabase> {
  if (!isIndexedDbSupported()) {
    return Promise.reject(
      new Error("IndexedDB is not available in this environment."),
    );
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(dbName, version);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAMES.records)) {
        db.createObjectStore(STORE_NAMES.records, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_NAMES.outbox)) {
        db.createObjectStore(STORE_NAMES.outbox, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB database."));
  });
}

async function runTransaction<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openAppDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = executor(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB transaction failed."));
    transaction.oncomplete = () => db.close();
    transaction.onerror = () => db.close();
  });
}

export async function putRecord<T>(
  storeName: StoreName,
  record: T,
): Promise<IDBValidKey> {
  return runTransaction(storeName, "readwrite", (store) => store.put(record));
}

export async function getRecord<T>(
  storeName: StoreName,
  id: string,
): Promise<T | undefined> {
  return runTransaction<T | undefined>(storeName, "readonly", (store) =>
    store.get(id),
  );
}

export async function getAllRecords<T>(storeName: StoreName): Promise<T[]> {
  return runTransaction<T[]>(storeName, "readonly", (store) => store.getAll());
}

export async function deleteRecord(
  storeName: StoreName,
  id: string,
): Promise<undefined> {
  return runTransaction<undefined>(storeName, "readwrite", (store) =>
    store.delete(id),
  );
}

export async function clearStore(storeName: StoreName): Promise<undefined> {
  return runTransaction<undefined>(storeName, "readwrite", (store) =>
    store.clear(),
  );
}

export async function enqueueOutboxMutation<TPayload>(
  action: string,
  payload: TPayload,
): Promise<OutboxMutation<TPayload>> {
  const mutation: OutboxMutation<TPayload> = {
    id: crypto.randomUUID(),
    action,
    payload,
    createdAt: Date.now(),
  };

  await putRecord(STORE_NAMES.outbox, mutation);
  return mutation;
}

export async function getPendingOutboxMutations<TPayload = unknown>(): Promise<
  OutboxMutation<TPayload>[]
> {
  const items = await getAllRecords<OutboxMutation<TPayload>>(
    STORE_NAMES.outbox,
  );
  return items.sort((a, b) => a.createdAt - b.createdAt);
}

export async function removeOutboxMutation(id: string): Promise<void> {
  await deleteRecord(STORE_NAMES.outbox, id);
}
