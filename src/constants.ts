/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Alimentação', icon: 'Utensils', color: '#f87171' },
  { id: 'transport', name: 'Transporte', icon: 'Car', color: '#60a5fa' },
  { id: 'home', name: 'Casa', icon: 'Home', color: '#fbbf24' },
  { id: 'entertainment', name: 'Lazer', icon: 'Tv', color: '#a78bfa' },
  { id: 'health', name: 'Saúde', icon: 'HeartPulse', color: '#4ade80' },
  { id: 'work', name: 'Trabalho/Salário', icon: 'Briefcase', color: '#2dd4bf' },
  { id: 'other', name: 'Outros', icon: 'Tag', color: '#94a3b8' }
];

// As transações agora vêm do banco de dados.
export const INITIAL_TRANSACTIONS: any[] = [];
