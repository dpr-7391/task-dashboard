import React from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, TrashIcon, TagIcon } from '@heroicons/react/24/outline';
import { useTaskContext } from '../../../context/TaskContext';
import { PROJECT_STYLES, PRIORITY_STYLES } from '../../../common/focoMeta';

function TaskItem({ task }) {
  const { toggleTask, deleteTask } = useTaskContext();

  const projectDot = PROJECT_STYLES[task.project] || 'bg-neutral-300';
  const priority = PRIORITY_STYLES[task.priority];

  return (
    <div
      className={`task-transition rounded-xl border ${
        task.isCompleted
          ? 'border-neutral-100 bg-white'
          : 'border-neutral-100 hover:border-foco-200 bg-white hover:bg-foco-50/40'
      } p-4 shadow-xs hover:shadow-md transition-all duration-200`}
      data-testid={`task-item-${task.id}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="checkbox-container" onClick={() => toggleTask(task.id)}>
            <input
              type="checkbox"
              checked={task.isCompleted}
              readOnly
              className="cursor-pointer"
              data-testid={`task-checkbox-${task.id}`}
            />
            <CheckIcon className="checkmark h-3 w-3 text-white cursor-pointer" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p
                className={`text-left text-sm font-semibold cursor-pointer truncate ${
                  task.isCompleted
                    ? 'line-through text-neutral-400'
                    : 'text-neutral-800'
                }`}
                onClick={() => toggleTask(task.id)}
                data-testid={`task-text-${task.id}`}
              >
                {task.title || task.text}
              </p>

              {task.isNew && !task.isCompleted && (
                <span
                  className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-foco-100 text-foco-700 shrink-0"
                  data-testid={`task-new-badge-${task.id}`}
                >
                  Nova
                </span>
              )}
            </div>

            {(task.project || task.due) && (
              <div className="mt-0.5 flex items-center gap-3 text-xs text-neutral-500">
                {task.project && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`inline-block h-1.5 w-1.5 rounded-full ${projectDot}`}></span>
                    {task.project}
                  </span>
                )}
                {task.due && <span>{task.due}</span>}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {priority && (
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${priority.className}`}
              data-testid={`task-priority-${task.id}`}
            >
              {priority.label}
            </span>
          )}

          <motion.button
            className={`delete-btn p-2 rounded-full ${
              task.isCompleted
                ? 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                : 'bg-transparent text-neutral-400 hover:bg-neutral-100'
            } transition-colors`}
            onClick={() => deleteTask(task.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            data-testid={`delete-task-${task.id}`}
          >
            <TrashIcon className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Display tags if they exist */}
      {task.tags && task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1" data-testid={`task-tags-${task.id}`}>
          {task.tags.map((tag, index) => (
            <div
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600"
            >
              <TagIcon className="h-3 w-3 mr-1" />
              {tag}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskItem;
