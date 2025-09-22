'use client';

import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, parseISO } from 'date-fns';
import { useTodoStore, TodoTask } from '@/stores/useTodoStore';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { PlusIcon, CheckIcon, TrashIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';

interface AddTaskForm {
  text: string;
}

const CalendarView: React.FC = () => {
  const { todos, addTodo, toggleTodoTask, deleteTodoTask, deleteTodoForDate } = useTodoStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm<AddTaskForm>();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const onSubmit = (data: AddTaskForm) => {
    if (selectedDate) {
      addTodo(selectedDate, data.text);
      reset();
    }
    setIsOpen(false);
  };

  const handleDateClick = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    setSelectedDate(dateStr);
    setIsOpen(true);
  };

  const hasTodos = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return !!todos[dateStr] && todos[dateStr].tasks.length > 0;
  };

  const taskCount = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return todos[dateStr]?.tasks.length || 0;
  };

  const handleDeleteAllForDate = () => {
    if (selectedDate) {
      deleteTodoForDate(selectedDate);
      setIsOpen(false);
      setSelectedDate(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">日历</h1>

        {/* Month Navigation */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            <ChevronLeftIcon className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-semibold text-gray-900">
            {format(currentMonth, 'yyyy年 MMMM')}
          </h2>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Weekdays */}
          <div className="grid grid-cols-7 gap-0.5 bg-gray-100 p-2 text-center">
            {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
              <div key={day} className="font-semibold text-gray-700 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-0.5 p-2">
            {days.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const isToday = isSameDay(day, new Date());
              const hasTasks = hasTodos(day);
              const count = taskCount(day);

              return (
                <button
                  key={dateStr}
                  onClick={() => handleDateClick(day)}
                  className={`
                    relative p-3 text-center border rounded-md transition-colors
                    ${isToday ? 'bg-blue-100 border-blue-300' : ''}
                    ${hasTasks ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:bg-gray-50'}
                  `}
                >
                  <span className="text-sm font-medium text-gray-900">
                    {format(day, 'd')}
                  </span>
                  {hasTasks && (
                    <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Modal */}
        <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <DialogPanel className="max-w-md mx-auto rounded bg-white p-6">
              <DialogTitle className="text-lg font-semibold text-gray-900 mb-4">
                {selectedDate ? format(parseISO(selectedDate), 'yyyy年MM月dd日') : ''} 的待办
              </DialogTitle>

              {/* Existing Tasks */}
              {selectedDate && todos[selectedDate] && (
                <div className="space-y-2 mb-4">
                  {todos[selectedDate].tasks.map((task: TodoTask) => (
                    <div key={task.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                      <button
                        onClick={() => toggleTodoTask(selectedDate, task.id)}
                        className={`flex-1 text-left ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}
                      >
                        {task.text}
                      </button>
                      <button
                        onClick={() => deleteTodoTask(selectedDate, task.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Task Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <textarea
                    {...register('text', { required: true })}
                    placeholder="添加新待办..."
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => { setIsOpen(false); setSelectedDate(null); }}
                    className="px-4 py-2 text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAllForDate}
                    className="px-4 py-2 text-red-600 bg-red-100 rounded-md hover:bg-red-200"
                  >
                    删除所有
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    <PlusIcon className="w-4 h-4 inline mr-1" />
                    添加
                  </button>
                </div>
              </form>
            </DialogPanel>
          </div>
        </Dialog>
      </div>
    </div>
  );
};

export default CalendarView;
