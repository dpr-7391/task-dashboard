import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';

beforeEach(() => {
  vi.stubEnv('VITE_ENABLE_DATA_HYDRATION', 'true');
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

afterEach(() => vi.unstubAllEnvs());

const taskList = () => within(screen.getByRole('region', { name: 'Lista de tarefas' }));

test('renders the seven reference tasks and consistent progress', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Minhas tarefas' })).toBeInTheDocument();
  expect(taskList().getAllByRole('checkbox')).toHaveLength(7);
  expect(screen.getByTestId('foco-progress-pct')).toHaveTextContent('14%');
  expect(screen.getByText('6 tarefas pendentes. Um passo de cada vez.')).toBeInTheDocument();
});

test('completing a task updates counters and progress', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Concluir Preparar reunião de alinhamento' }));
  expect(screen.getByTestId('foco-progress-pct')).toHaveTextContent('29%');
  expect(screen.getByText('5 tarefas pendentes. Um passo de cada vez.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Concluídas' }));
  expect(taskList().getAllByRole('checkbox')).toHaveLength(2);
});

test('date filters and accent-insensitive search narrow the list', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Hoje' }));
  expect(taskList().getAllByRole('checkbox')).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: 'Próximas' }));
  expect(taskList().getAllByRole('checkbox')).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'reuniao' } });
  expect(taskList().getAllByRole('checkbox')).toHaveLength(1);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'not a task' } });
  expect(screen.getByText('Nenhuma tarefa encontrada.')).toBeInTheDocument();
});

test('project navigation filters tasks and can return to all tasks', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Trabalho 3' }));
  expect(taskList().getAllByRole('checkbox')).toHaveLength(3);
  fireEvent.click(screen.getByTestId('foco-nav-minhas-tarefas'));
  expect(taskList().getAllByRole('checkbox')).toHaveLength(7);
});

test('creates a task through the accessible dialog', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Nova tarefa' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Título da tarefa' }), { target: { value: 'Revisar implementação' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvar tarefa' }));
  expect(screen.getByText('Revisar implementação')).toBeInTheDocument();
  expect(taskList().getAllByRole('checkbox')).toHaveLength(8);
});

test('keyboard shortcut focuses search', () => {
  render(<App />);
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  expect(screen.getByRole('searchbox')).toHaveFocus();
});

test('clean builds show a consistent empty state', () => {
  vi.stubEnv('VITE_ENABLE_DATA_HYDRATION', 'false');
  render(<App />);
  expect(screen.getByTestId('foco-progress-pct')).toHaveTextContent('0%');
  expect(screen.getByText('Nenhuma tarefa encontrada.')).toBeInTheDocument();
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
});

test('adds and filters a new project', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Novo projeto' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Nome do projeto' }), { target: { value: 'Estudos' } });
  fireEvent.click(screen.getByRole('button', { name: 'Adicionar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Estudos 0' }));
  expect(screen.getByRole('heading', { name: 'Estudos' })).toBeInTheDocument();
  expect(screen.getByText('Nenhuma tarefa encontrada.')).toBeInTheDocument();
});
