'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { format, parseISO } from 'date-fns';
import { useTodoStore, Note } from '@/stores/useTodoStore';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { PlusIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline';

interface AddNoteForm {
  content: string;
}

const TimelineView: React.FC = () => {
  const { notes, addNote, deleteNote, updateNote } = useTodoStore();
  const [isOpen, setIsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const { register, handleSubmit, reset } = useForm<AddNoteForm>();

  const onSubmit = (data: AddNoteForm) => {
    addNote(data.content);
    reset();
    setIsOpen(false);
  };

  const handleEdit = (note: Note) => {
    setEditContent(note.content);
    setEditingId(note.id);
    setEditOpen(true);
  };

  const onEditSubmit = () => {
    if (editingId && editContent.trim()) {
      updateNote(editingId, editContent);
      setEditOpen(false);
      setEditingId(null);
      setEditContent('');
    }
  };

  const sortedNotes = [...notes].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">时间轴</h1>
        
        {/* Add Note Button */}
        <button
          onClick={() => setIsOpen(true)}
          className="mb-6 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md shadow hover:bg-blue-700"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          添加备忘
        </button>

        <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <DialogPanel className="max-w-md rounded bg-white p-6">
              <DialogTitle className="text-lg font-semibold text-gray-900 mb-4">
                添加备忘
              </DialogTitle>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <textarea
                  {...register('content', { required: true })}
                  placeholder="输入您的备忘..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                />
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    保存
                  </button>
                </div>
              </form>
            </DialogPanel>
          </div>
        </Dialog>

        {/* Timeline */}
        <div className="relative">
          {sortedNotes.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无备忘记录。添加第一个吧！</p>
          ) : (
            <div className="space-y-6">
              {sortedNotes.map((note) => (
                <div key={note.id} className="flex items-center space-x-4">
                  {/* Timeline Line */}
                  <div className="flex-1 relative">
                    <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-200"></div>
                    <div className="absolute left-4 top-0 w-3 h-3 bg-blue-600 rounded-full"></div>
                  </div>

                  {/* Note Content */}
                  <div className="flex-1 bg-white p-4 rounded-lg shadow-md border border-gray-200">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm text-gray-500">
                        {format(parseISO(note.timestamp), 'yyyy-MM-dd HH:mm')}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(note)}
                          className="text-blue-600 hover:text-blue-800"
                          title="编辑"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="text-red-600 hover:text-red-800"
                          title="删除"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-800">{note.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="max-w-md rounded bg-white p-6">
            <DialogTitle className="text-lg font-semibold text-gray-900 mb-4">
              编辑备忘
            </DialogTitle>
            <form onSubmit={(e) => { e.preventDefault(); onEditSubmit(); }} className="space-y-4">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
              />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  更新
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
};

export default TimelineView;
