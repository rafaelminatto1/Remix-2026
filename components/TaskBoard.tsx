"use client";

import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { tasksService, tasksToBoard } from "../services/tasks";
import { CheckCircleIcon, ClockIcon, FileTextIcon, PlusIcon } from "./Icons";
import TaskModal from "./TaskModal";

// --- Types ---
export interface TaskLabel {
  id: string;
  text: string;
  color: string;
}

export interface TaskChecklist {
  id: string;
  title: string;
  items: { id: string; text: string; isCompleted: boolean }[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  columnId: string;
  labels: TaskLabel[];
  checklists: TaskChecklist[];
  assignees: string[]; // Professional IDs
  linkedPatients: string[]; // Patient IDs
  dueDate?: string;
  createdAt: string;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

// --- Colunas padrão (estrutura fixa — tasks são persistidas no Firestore com columnId) ---
const DEFAULT_COLUMNS: Column[] = [
  { id: "todo", title: "A Fazer", taskIds: [] },
  { id: "in_progress", title: "Em Andamento", taskIds: [] },
  { id: "done", title: "Concluído", taskIds: [] },
];

const EMPTY_BOARD = {
  tasks: {} as Record<string, Task>,
  columns: {
    todo: { id: "todo", title: "A Fazer", taskIds: [] },
    in_progress: { id: "in_progress", title: "Em Andamento", taskIds: [] },
    done: { id: "done", title: "Concluído", taskIds: [] },
  } as Record<string, Column>,
  columnOrder: ["todo", "in_progress", "done"],
};

export default function TaskBoard() {
  const { profile } = useAuth();
  const [data, setData] = useState(EMPTY_BOARD);
  const [isAddingTaskTo, setIsAddingTaskTo] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // ─── Sincronização em tempo real com Firestore ───────────────────────────
  useEffect(() => {
    if (!profile?.clinicId) return;
    const unsub = tasksService.subscribe(profile.clinicId, (tasks) => {
      setData(tasksToBoard(tasks, DEFAULT_COLUMNS));
    });
    return unsub;
  }, [profile?.clinicId]);

  const onDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, draggableId } = result;

      if (!destination) return;
      if (destination.droppableId === source.droppableId && destination.index === source.index)
        return;

      const startColumn = data.columns[source.droppableId];
      const finishColumn = data.columns[destination.droppableId];

      if (startColumn === finishColumn) {
        const newTaskIds = Array.from(startColumn.taskIds);
        newTaskIds.splice(source.index, 1);
        newTaskIds.splice(destination.index, 0, draggableId);
        const newColumn = { ...startColumn, taskIds: newTaskIds };
        setData((prev) => ({ ...prev, columns: { ...prev.columns, [newColumn.id]: newColumn } }));
        return;
      }

      // Atualiza UI otimisticamente
      const startTaskIds = Array.from(startColumn.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStart = { ...startColumn, taskIds: startTaskIds };

      const finishTaskIds = Array.from(finishColumn.taskIds);
      finishTaskIds.splice(destination.index, 0, draggableId);
      const newFinish = { ...finishColumn, taskIds: finishTaskIds };

      const updatedTask = { ...data.tasks[draggableId], columnId: finishColumn.id };

      setData((prev) => ({
        ...prev,
        tasks: { ...prev.tasks, [draggableId]: updatedTask },
        columns: { ...prev.columns, [newStart.id]: newStart, [newFinish.id]: newFinish },
      }));

      // Persiste no Firestore
      await tasksService.moveTask(draggableId, finishColumn.id);
    },
    [data]
  );

  const handleQuickAdd = useCallback(
    async (columnId: string) => {
      if (!newTaskTitle.trim() || !profile?.clinicId) {
        setIsAddingTaskTo(null);
        return;
      }

      const taskData = {
        title: newTaskTitle.trim(),
        columnId,
        labels: [],
        checklists: [],
        assignees: [],
        linkedPatients: [],
      };

      setNewTaskTitle("");
      setIsAddingTaskTo(null);

      // Persiste no Firestore — o onSnapshot atualiza o board automaticamente
      await tasksService.create(profile.clinicId, taskData);
    },
    [newTaskTitle, profile?.clinicId]
  );

  return (
    <div className="h-full flex flex-col">
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 h-full overflow-x-auto pb-4 items-start">
          {data.columnOrder.map((columnId) => {
            const column = data.columns[columnId];
            const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

            return (
              <div
                key={column.id}
                className="w-80 shrink-0 flex flex-col bg-slate-100/50 rounded-2xl border border-slate-200/60 max-h-full"
              >
                <div className="p-4 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">{column.title}</h3>
                  <span className="bg-slate-200/50 text-slate-500 text-xs font-bold px-2 py-1 rounded-md">
                    {tasks.length}
                  </span>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 p-3 pt-0 overflow-y-auto custom-scrollbar min-h-[150px] transition-colors ${snapshot.isDraggingOver ? "bg-slate-200/30" : ""}`}
                    >
                      {tasks.map((task, index) => (
                        <Draggable {...{ key: task.id }} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-3 group cursor-pointer hover:border-primary/30 hover:shadow-md transition-all ${snapshot.isDragging ? "shadow-lg rotate-2 scale-105 border-primary/50" : ""}`}
                              onClick={() => setSelectedTask(task)}
                            >
                              {/* Labels */}
                              {task.labels.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {task.labels.map((label) => (
                                    <span
                                      key={label.id}
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${label.color}`}
                                    >
                                      {label.text}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <h4 className="text-sm font-bold text-slate-800 mb-2 leading-tight">
                                {task.title}
                              </h4>

                              {/* Mentions / Linked Patients */}
                              {task.linkedPatients.length > 0 && (
                                <div className="flex items-center gap-1 mb-3">
                                  <span className="text-[10px] font-semibold bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded border border-purple-100">
                                    @{task.linkedPatients[0]}
                                  </span>
                                </div>
                              )}

                              {/* Footer Icons */}
                              <div className="flex items-center justify-between text-slate-400 mt-3">
                                <div className="flex items-center gap-3">
                                  {task.checklists.length > 0 && (
                                    <div
                                      className="flex items-center gap-1 text-xs"
                                      title="Checklists"
                                    >
                                      <CheckCircleIcon className="w-3.5 h-3.5" />
                                      <span>
                                        {task.checklists.reduce(
                                          (acc, c) =>
                                            acc + c.items.filter((i) => i.isCompleted).length,
                                          0
                                        )}
                                        /
                                        {task.checklists.reduce(
                                          (acc, c) => acc + c.items.length,
                                          0
                                        )}
                                      </span>
                                    </div>
                                  )}
                                  {task.description && (
                                    <FileTextIcon
                                      className="w-3.5 h-3.5"
                                      title="Possui descrição"
                                    />
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  {task.dueDate && (
                                    <div
                                      className={`flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${new Date(task.dueDate) < new Date() ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500"}`}
                                    >
                                      <ClockIcon className="w-3 h-3" />
                                      {new Date(task.dueDate).toLocaleDateString("pt-BR", {
                                        day: "2-digit",
                                        month: "short",
                                      })}
                                    </div>
                                  )}
                                  {task.assignees.length > 0 && (
                                    <div
                                      className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold shadow-sm"
                                      title={task.assignees.join(", ")}
                                    >
                                      {task.assignees[0].charAt(0)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}

                      {/* Quick Add Form */}
                      {isAddingTaskTo === column.id ? (
                        <div className="bg-white p-3 rounded-xl border border-primary shadow-sm mt-2">
                          <textarea
                            placeholder="O que precisa ser feito?"
                            className="w-full text-sm outline-none resize-none"
                            rows={2}
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleQuickAdd(column.id);
                              }
                            }}
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => setIsAddingTaskTo(null)}
                              className="text-xs text-slate-500 hover:text-slate-700 font-medium px-2 py-1"
                            >
                              Cancelar
                            </button>
                            <button
                              onClick={() => handleQuickAdd(column.id)}
                              className="text-xs bg-primary text-white font-bold px-3 py-1 rounded hover:bg-primary/90"
                            >
                              Adicionar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setIsAddingTaskTo(column.id)}
                          className="w-full mt-2 py-2 flex items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-xl transition-colors"
                        >
                          <PlusIcon className="w-4 h-4" /> Adicionar Cartão
                        </button>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}

          {/* Add Column Button */}
          <button className="w-80 shrink-0 py-3 flex items-center justify-center gap-2 text-sm font-bold text-slate-500 bg-slate-100/50 hover:bg-slate-200/50 border border-slate-200/60 border-dashed rounded-2xl transition-colors">
            <PlusIcon className="w-4 h-4" /> Nova Coluna
          </button>
        </div>
      </DragDropContext>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onSave={async (updatedTask) => {
            // Atualiza UI otimisticamente
            setData((prev) => ({
              ...prev,
              tasks: { ...prev.tasks, [updatedTask.id]: updatedTask },
            }));
            // Persiste no Firestore
            const { id, createdAt, ...fields } = updatedTask as any;
            await tasksService.update(updatedTask.id, fields);
          }}
        />
      )}
    </div>
  );
}
