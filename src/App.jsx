import React, { useEffect, useRef, useState } from 'react';
import { BellIcon, CalendarIcon, CheckIcon, ChevronRightIcon, ClipboardDocumentCheckIcon, MagnifyingGlassIcon, PlusIcon, Squares2X2Icon } from '@heroicons/react/24/outline';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import { TagProvider, useTagContext } from './context/TagContext';
import { ListProvider } from './context/ListContext';
import { PROJECT_LABELS, PROJECT_STYLES, PRIORITY_STYLES } from './common/focoMeta';
import GlobalTaskForm from './features/tasks/components/GlobalTaskForm';
import './foco.css';

const FILTERS = ['Todas', 'Hoje', 'Próximas', 'Concluídas'];
const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function TaskRow({ task }) {
  const { toggleTask } = useTaskContext();
  const priority = PRIORITY_STYLES[task.priority];
  const title = task.title || task.text;
  const project = task.project || task.tags?.find(tag => PROJECT_LABELS.includes(tag));
  return (
    <li className={`foco-task ${task.isNew && !task.isCompleted ? 'is-new' : ''}`}>
      <label className="foco-task-label">
        <span className="foco-check">
          <input type="checkbox" checked={task.isCompleted} onChange={() => toggleTask(task.id)} aria-label={`Concluir ${title}`} />
          <CheckIcon aria-hidden="true" />
        </span>
        <span className="foco-task-content">
          <span className="foco-task-heading">
            <span className={task.isCompleted ? 'foco-completed' : ''}>{title}</span>
            {task.isNew && !task.isCompleted && <span className="foco-new-badge">Nova</span>}
          </span>
          {(project || task.due) && <span className="foco-task-meta">
            {project && <span><i className={`foco-dot ${PROJECT_STYLES[project] || 'bg-dot-trabalho'}`} />{project}</span>}
            {task.due && <span>{task.due}</span>}
          </span>}
        </span>
      </label>
      {priority && <span className={`foco-priority ${priority.className}`}>{priority.label}</span>}
    </li>
  );
}

function FocoShell() {
  const { tasks, stats } = useTaskContext();
  const { addTag } = useTagContext();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todas');
  const [project, setProject] = useState(null);
  const [projects, setProjects] = useState(PROJECT_LABELS);
  const [showProject, setShowProject] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef(null);
  const dialogRef = useRef(null);
  const newTaskRef = useRef(null);
  const percent = stats.total ? Math.round(stats.completed / stats.total * 100) : 0;

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (showForm) dialogRef.current?.showModal();
    else if (dialogRef.current?.open) dialogRef.current.close();
  }, [showForm]);

  const matchesProject = (task, name) => task.project === name || (!task.project && task.tags?.includes(name));
  const visibleTasks = tasks.filter(task => {
    if (project && !matchesProject(task, project)) return false;
    if (query && !normalize(`${task.title || task.text} ${task.project || ''} ${task.due || ''}`).includes(normalize(query))) return false;
    if (filter === 'Concluídas') return task.isCompleted;
    if (filter === 'Hoje') return !task.isCompleted && task.due?.startsWith('Hoje');
    if (filter === 'Próximas') return !task.isCompleted && task.due && !task.due.startsWith('Hoje') && task.due !== 'Ontem';
    return true;
  });

  function createProject(event) {
    event.preventDefault();
    const name = projectName.trim();
    if (!name || projects.some(item => normalize(item) === normalize(name))) return;
    setProjects([...projects, name]);
    addTag(name);
    setProjectName('');
    setShowProject(false);
  }

  return (
    <div className="foco-app" data-testid="app">
      <aside className="foco-sidebar" data-testid="foco-sidebar">
        <a className="foco-brand" href="#main" aria-label="Foco, ir para minhas tarefas">
          <span className="foco-brand-mark" aria-hidden="true"><i /><i /></span><span>Foco</span>
        </a>
        <nav className="foco-nav" aria-label="Navegação principal">
          <button type="button" disabled title="Em breve"><Squares2X2Icon />Visão geral</button>
          <button type="button" className={!project ? 'is-active' : ''} aria-current={!project ? 'page' : undefined} onClick={() => setProject(null)} data-testid="foco-nav-minhas-tarefas"><ClipboardDocumentCheckIcon /><span>Minhas tarefas</span><b>{stats.remaining}</b></button>
          <button type="button" disabled title="Em breve"><CalendarIcon />Calendário</button>
          <button type="button" disabled title="Em breve"><ClipboardDocumentCheckIcon />Processos</button>
        </nav>
        <section className="foco-projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading">Projetos</h2>
          {projects.map(name => <button key={name} type="button" className={project === name ? 'is-active' : ''} aria-pressed={project === name} onClick={() => setProject(project === name ? null : name)}>
            <i className={`foco-dot ${PROJECT_STYLES[name] || 'bg-dot-trabalho'}`} /><span>{name}</span><small>{tasks.filter(task => !task.isCompleted && matchesProject(task, name)).length}</small>
          </button>)}
          <button type="button" className="foco-new-project" onClick={() => setShowProject(!showProject)} aria-expanded={showProject}><PlusIcon />Novo projeto</button>
          {showProject && <form onSubmit={createProject} className="foco-project-form"><label htmlFor="project-name">Nome do projeto</label><input id="project-name" value={projectName} onChange={event => setProjectName(event.target.value)} required autoFocus maxLength={40} /><button type="submit">Adicionar</button></form>}
        </section>
        <div className="foco-user"><span className="foco-avatar">DP</span><span><strong>Davi Perez</strong><small>davi@foco.app</small></span><ChevronRightIcon aria-hidden="true" /></div>
      </aside>
      <div className="foco-workspace">
        <header className="foco-header" data-testid="foco-header">
          <div className="foco-search"><MagnifyingGlassIcon aria-hidden="true" /><input ref={searchRef} type="search" aria-label="Buscar tarefas" placeholder="Buscar tarefas..." value={query} onChange={event => setQuery(event.target.value)} data-testid="foco-search" /><kbd>⌘ K</kbd></div>
          <div className="foco-notifications"><button type="button" className="foco-bell" aria-label="Notificações" aria-expanded={showNotifications} onClick={() => setShowNotifications(!showNotifications)}><BellIcon /><i /></button>{showNotifications && <div className="foco-notification-panel" role="status">Você está em dia. Nenhuma nova notificação.</div>}</div>
        </header>
        <main id="main" className="foco-main">
          <div className="foco-title-row" data-testid="app-header"><div><h1>{project || 'Minhas tarefas'}</h1><p>{stats.remaining} {stats.remaining === 1 ? 'tarefa pendente' : 'tarefas pendentes'}. Um passo de cada vez.</p></div><button ref={newTaskRef} className="foco-primary" type="button" onClick={() => setShowForm(true)} data-testid="show-task-form-button"><PlusIcon />Nova tarefa</button></div>
          <section className="foco-progress" aria-label="Progresso de hoje" data-testid="foco-progress"><div><h2>Progresso de hoje</h2><p>{stats.completed} de {stats.total} tarefas concluídas</p></div><div className="foco-progress-track" role="progressbar" aria-label="Tarefas concluídas" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${percent}%` }} /></div><strong data-testid="foco-progress-pct">{percent}%</strong></section>
          <div className="foco-filters" role="group" aria-label="Filtrar tarefas">{FILTERS.map(name => <button key={name} type="button" aria-pressed={filter === name} className={filter === name ? 'is-active' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div>
          <section className="foco-task-list" aria-label="Lista de tarefas"><ul>{visibleTasks.map(task => <TaskRow key={task.id} task={task} />)}</ul>{visibleTasks.length === 0 && <p className="foco-empty" role="status">Nenhuma tarefa encontrada.</p>}<footer><span>{visibleTasks.length} {visibleTasks.length === 1 ? 'tarefa' : 'tarefas'} no total</span><span>{stats.remaining} pendentes · {stats.completed} {stats.completed === 1 ? 'concluída' : 'concluídas'}</span></footer></section>
        </main>
      </div>
      <dialog className="foco-dialog" ref={dialogRef} aria-labelledby="new-task-heading" onCancel={() => setShowForm(false)} onClose={() => { setShowForm(false); newTaskRef.current?.focus(); }}><h2 id="new-task-heading">Nova tarefa</h2>{showForm && <GlobalTaskForm onCancel={() => setShowForm(false)} />}</dialog>
    </div>
  );
}

export default function App() {
  return <TaskProvider><TagProvider><ListProvider><FocoShell /></ListProvider></TagProvider></TaskProvider>;
}
