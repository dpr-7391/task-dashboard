import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, MagnifyingGlassIcon, BellIcon } from '@heroicons/react/24/outline';
import {
  Squares2x2Icon,
  CheckBadgeIcon,
  CalendarIcon,
  FolderIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { PlusIcon as PlusSmIcon } from '@heroicons/react/24/outline';

import { TaskProvider, useTaskContext } from './context/TaskContext';
import { TagProvider } from './context/TagContext';
import { ListProvider, useListContext } from './context/ListContext';

import { PROJECT_STYLES, PROJECT_LABELS, DEFAULT_PRIORITY } from './common/focoMeta';

import GlobalTaskForm from './features/tasks/components/GlobalTaskForm';
import TaskBoard from './features/lists/components/TaskBoard';

/* ---------- Sidebar (Foco layout, Figma 2009:173) ---------- */

function Sidebar() {
  const { stats } = useTaskContext();
  const { taskLists } = useListContext();

  return (
    <aside
      className="hidden md:flex w-64 shrink-0 flex-col bg-white border-r border-neutral-200 pt-8 px-5 pb-5"
      data-testid="foco-sidebar"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 pb-9">
        <div
          className="h-8 w-8 -rotate-6 rounded-[9px] bg-foco-600 shadow-foco-logo flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="space-y-1">
            <div className="h-[3px] w-[13px] rounded-[3px] bg-white" />
            <div className="h-[3px] w-2 rounded-[3px] bg-white ml-auto" />
          </div>
        </div>
        <span className="font-heading text-[23px] font-bold tracking-tight text-neutral-900">
          Foco
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5">
        <button
          type="button"
          className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-neutral-500 hover:bg-neutral-100 transition-colors text-left"
        >
          <Squares2x2Icon className="h-5 w-5" />
          Visão geral
        </button>
        <button
          type="button"
          className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] bg-foco-100 text-foco-700 font-semibold transition-colors text-left"
          data-testid="foco-nav-minhas-tarefas"
        >
          <CheckBadgeIcon className="h-5 w-5" />
          <span className="flex-1">Minhas tarefas</span>
          <span className="text-xs font-semibold text-foco-700 bg-white rounded-full px-2 py-0.5">
            {stats.remaining}
          </span>
        </button>
        <button
          type="button"
          className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-neutral-500 hover:bg-neutral-100 transition-colors text-left"
        >
          <CalendarIcon className="h-5 w-5" />
          Calendário
        </button>
      </nav>

      {/* Projects */}
      <div className="pt-9">
        <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.135em] text-neutral-400 uppercase">
          Projetos
        </p>
        <div className="flex flex-col gap-1.5">
          {PROJECT_LABELS.map((name) => {
            const list = taskLists.find(
              (l) => l.id.toLowerCase() === name.toLowerCase()
            );
            const count = list
              ? `${list.title}`
              : '';
            return (
              <button
                key={name}
                type="button"
                className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-neutral-600 hover:bg-neutral-100 transition-colors text-left"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${PROJECT_STYLES[name]}`}
                  aria-hidden="true"
                />
                <span className="flex-1">{name}</span>
                {list && (
                  <span className="text-xs text-neutral-400">{count && ''}</span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-neutral-400 hover:text-foco-600 transition-colors text-left"
            data-testid="foco-new-project"
          >
            <PlusSmIcon className="h-4 w-4" />
            Novo projeto
          </button>
        </div>
      </div>

      {/* User */}
      <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center gap-3 px-1">
        <div className="h-9 w-9 rounded-xl bg-foco-300 text-foco-800 flex items-center justify-center text-xs font-bold">
          DP
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-neutral-900 leading-none">Davi Perez</p>
          <p className="text-[10px] text-neutral-400 mt-1 truncate">davi@foco.app</p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- Progress bar (Figma: horizontal band) ---------- */

function ProgressSummary() {
  const { stats } = useTaskContext();

  const pct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div
      className="mb-6 bg-white rounded-xl border border-neutral-200 shadow-soft px-5 py-4 flex items-center gap-5"
      data-testid="foco-progress"
    >
      <div className="shrink-0">
        <p className="text-[13px] font-semibold text-neutral-900">Progresso de hoje</p>
        <p className="text-xs text-neutral-500 mt-0.5">
          {stats.completed} de {stats.total} tarefas concluídas
        </p>
      </div>
      <div className="flex-1 h-1.5 rounded-full bg-foco-50 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: 'linear-gradient(90deg, #7359e9 0%, #a084f8 100%)',
          }}
        />
      </div>
      <span className="shrink-0 text-sm font-black text-foco-700" data-testid="foco-progress-pct">
        {pct}%
      </span>
    </div>
  );
}

/* ---------- Header (frosted glass) ---------- */

function Header() {
  return (
    <header
      className="glass-foco border-b border-neutral-200/90 h-20 flex items-center px-6 gap-4 sticky top-0 z-10"
      data-testid="foco-header"
    >
      <div className="flex items-center gap-2.5 max-w-md flex-1">
        <MagnifyingGlassIcon className="h-5 w-5 text-neutral-400" />
        <input
          type="text"
          placeholder="Buscar tarefas..."
          className="bg-transparent outline-none text-sm text-neutral-700 w-full placeholder:text-neutral-400"
          data-testid="foco-search"
        />
        <kbd className="text-[10px] text-neutral-400 bg-neutral-50 border border-neutral-200 rounded-md px-1.5 py-0.5">
          Ctrl K
        </kbd>
      </div>
      <div className="ml-auto">
        <button
          type="button"
          className="relative h-10 w-10 rounded-[11px] border border-neutral-200 bg-white flex items-center justify-center text-neutral-600 hover:bg-neutral-50 transition-colors"
          aria-label="Notificações"
        >
          <BellIcon className="h-5 w-5" />
          <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-rose-400 border border-white" />
        </button>
      </div>
    </header>
  );
}

/* ---------- Main App (Foco layout) ---------- */

function FocoShell() {
  const [showInput, setShowInput] = useState(false);

  return (
    <div
      className="flex min-h-screen bg-foco-50 text-neutral-900"
      data-testid="app"
    >
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1 px-7 py-8 max-w-5xl w-full mx-auto">
          <ProgressSummary />

          <div
            className="mb-6 bg-white rounded-2xl shadow-soft p-6 border border-neutral-100"
            data-testid="app-header"
          >
            <div className="flex justify-between items-center mb-6 gap-4">
              <div className="min-w-0">
                <h1 className="font-heading text-3xl font-bold text-neutral-900 tracking-tight">
                  Minhas tarefas
                </h1>
              </div>

              <motion.button
                className="flex items-center justify-center shrink-0 py-2.5 px-4 bg-foco-600 hover:bg-foco-700 text-white rounded-[10px] text-sm font-semibold shadow-foco-button transition-colors"
                onClick={() => setShowInput(!showInput)}
                whileTap={{ scale: 0.97 }}
                data-testid="show-task-form-button"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Criar tarefa
              </motion.button>
            </div>

            <AnimatePresence>
              {showInput && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                  data-testid="task-form-container"
                >
                  <GlobalTaskForm onCancel={() => setShowInput(false)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* The TaskBoard component now manages all task lists */}
          <TaskBoard />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <TagProvider>
        <ListProvider>
          <FocoShell />
        </ListProvider>
      </TagProvider>
    </TaskProvider>
  );
}

export default App;
