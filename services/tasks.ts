import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import type { Column, Task } from "../components/TaskBoard";
import { db } from "../lib/firebase";

const TASKS_COL = "tasks";

// ─── Tasks CRUD ──────────────────────────────────────────────────────────────

export const tasksService = {
  /** Retorna snapshot em tempo real de tasks da clínica, ordenadas por coluna e criação */
  subscribe(clinicId: string, callback: (tasks: Task[]) => void): Unsubscribe {
    const q = query(
      collection(db, TASKS_COL),
      where("clinicId", "==", clinicId),
      orderBy("columnId", "asc"),
      orderBy("createdAt", "asc")
    );
    return onSnapshot(q, (snap) => {
      const tasks = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Task);
      callback(tasks);
    });
  },

  async list(clinicId: string): Promise<Task[]> {
    const q = query(
      collection(db, TASKS_COL),
      where("clinicId", "==", clinicId),
      orderBy("columnId", "asc"),
      orderBy("createdAt", "asc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Task);
  },

  async create(clinicId: string, task: Omit<Task, "id" | "createdAt">): Promise<string> {
    const ref = await addDoc(collection(db, TASKS_COL), {
      ...task,
      clinicId,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  },

  async update(taskId: string, data: Partial<Omit<Task, "id" | "createdAt">>): Promise<void> {
    await updateDoc(doc(db, TASKS_COL, taskId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },

  async delete(taskId: string): Promise<void> {
    await deleteDoc(doc(db, TASKS_COL, taskId));
  },

  /** Move task para outra coluna — atualiza apenas columnId */
  async moveTask(taskId: string, newColumnId: string): Promise<void> {
    await updateDoc(doc(db, TASKS_COL, taskId), {
      columnId: newColumnId,
      updatedAt: serverTimestamp(),
    });
  },

  /** Reordena múltiplas tasks em batch após drag-and-drop */
  async reorderTasks(updates: { id: string; columnId: string; order: number }[]): Promise<void> {
    const batch = writeBatch(db);
    for (const { id, columnId, order } of updates) {
      batch.update(doc(db, TASKS_COL, id), { columnId, order, updatedAt: serverTimestamp() });
    }
    await batch.commit();
  },
};

/** Converte array de tasks do Firestore para o formato { tasks, columns, columnOrder } que o TaskBoard usa */
export function tasksToBoard(
  tasks: Task[],
  defaultColumns: Column[]
): { tasks: Record<string, Task>; columns: Record<string, Column>; columnOrder: string[] } {
  const tasksMap: Record<string, Task> = {};
  const columnMap: Record<string, Column> = {};

  for (const col of defaultColumns) {
    columnMap[col.id] = { ...col, taskIds: [] };
  }

  for (const task of tasks) {
    tasksMap[task.id] = task;
    if (columnMap[task.columnId]) {
      columnMap[task.columnId].taskIds.push(task.id);
    }
  }

  return {
    tasks: tasksMap,
    columns: columnMap,
    columnOrder: defaultColumns.map((c) => c.id),
  };
}
