'use client';

import React, { useEffect } from 'react';
import { Tab } from '@headlessui/react';
import TimelineView from '@/components/TimelineView';
import CalendarView from '@/components/CalendarView';
import { useTodoStore } from '@/stores/useTodoStore';

function Home() {
  const { loadData } = useTodoStore();

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen">
      <Tab.Group>
        <Tab.List className="flex space-x-1 bg-blue-900/20 p-1 rounded-xl m-4">
          <Tab
            className={({ selected }) =>
              `w-full py-2.5 text-sm leading-5 font-medium text-blue-700 rounded-lg transition-all ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }
          >
            时间轴
          </Tab>
          <Tab
            className={({ selected }) =>
              `w-full py-2.5 text-sm leading-5 font-medium text-blue-700 rounded-lg transition-all ${
                selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
              }`
            }
          >
            日历
          </Tab>
        </Tab.List>
        <Tab.Panels className="mt-2">
          <Tab.Panel className="p-4">
            <TimelineView />
          </Tab.Panel>
          <Tab.Panel className="p-4">
            <CalendarView />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
}

export default Home;
