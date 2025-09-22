import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

export interface Note {
  id: string;
  content: string;
  timestamp: string; // ISO string
}

export interface TodoTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Todo {
  id: string;
  date: string; // YYYY-MM-DD
  tasks: TodoTask[];
}

interface TodoStore {
  notes: Note[];
  todos: Record<string, Todo>; // key: date (YYYY-MM-DD)
  
  addNote: (content: string) => void;
  deleteNote: (id: string) => void;
  updateNote: (id: string, content: string) => void;
  
  addTodo: (date: string, text: string) => void;
  toggleTodoTask: (date: string, taskId: string) => void;
  deleteTodoTask: (date: string, taskId: string) => void;
  deleteTodoForDate: (date: string) => void;
  
  loadData: () => void; // Manual load if needed
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      notes: [],
      todos: {},
      
      addNote: (content) => {
        if (!content.trim()) return;
        const timestamp = new Date().toISOString();
        set((state) => ({
          notes: [...state.notes, { id: uuidv4(), content, timestamp }],
        }));
      },
      
      deleteNote: (id) => {
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id),
        }));
      },
      
      updateNote: (id, content) => {
        if (!content.trim()) return;
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, content } : note
          ),
        }));
      },
      
      addTodo: (date, text) => {
        if (!text.trim()) return;
        const taskId = uuidv4();
        set((state) => {
          const existing = state.todos[date] || { id: uuidv4(), date, tasks: [] };
          const newTask: TodoTask = { id: taskId, text, completed: false };
          return {
            todos: {
              ...state.todos,
              [date]: {
                ...existing,
                tasks: [...existing.tasks, newTask],
              },
            },
          };
        });
      },
      
      toggleTodoTask: (date, taskId) => {
        set((state) => ({
          todos: {
            ...state.todos,
            [date]: {
              ...state.todos[date],
              tasks: state.todos[date]?.tasks.map((task) =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
              ) || [],
            },
          },
        }));
      },
      
      deleteTodoTask: (date, taskId) => {
        set((state) => ({
          todos: {
            ...state.todos,
            [date]: {
              ...state.todos[date],
              tasks: state.todos[date]?.tasks.filter((task) => task.id !== taskId) || [],
            },
          },
        }));
      },
      
      deleteTodoForDate: (date) => {
        set((state) => {
          const { [date]: omitted, ...rest } = state.todos;
          return { todos: rest };
        });
      },
      
      loadData: () => {
        // Zustand persist handles loading, but this can be called manually if needed
        const { notes, todos } = get();
        if (notes.length === 0 && Object.keys(todos).length === 0) {
          // Optional: load initial data if empty
        }
      },
    }),
    {
      name: 'todo-calendar-storage',
      partialize: (state) => ({ notes: state.notes, todos: state.todos }),
    }
  )
);
