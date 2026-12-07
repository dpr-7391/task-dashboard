/**
 * Foco design metadata — project dots and priority badges.
 * Values measured from Figma frame 2009:173 ("Foco — Minhas tarefas atualizadas").
 */

export const PROJECT_STYLES = {
  Trabalho: 'bg-dot-trabalho',
  Pessoal: 'bg-dot-pessoal',
  Produto: 'bg-dot-produto',
};

export const PROJECT_LABELS = Object.keys(PROJECT_STYLES);

export const PRIORITY_STYLES = {
  alta: { label: 'Alta', className: 'badge-alta' },
  media: { label: 'Média', className: 'badge-media' },
  baixa: { label: 'Baixa', className: 'badge-baixa' },
};

export const DEFAULT_PRIORITY = 'media';
