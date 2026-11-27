import { useSyncExternalStore } from 'react';

const KEYWORD_STORAGE_KEY = 'hireflow.candidateJobSearch.keyword';
const LOCATION_STORAGE_KEY = 'hireflow.candidateJobSearch.location';

export interface CandidateJobSearch {
  keyword: string;
  location: string;
}

const EMPTY_SEARCH: CandidateJobSearch = { keyword: '', location: '' };
const listeners = new Set<() => void>();

const readStoredSearch = (): CandidateJobSearch => {
  if (typeof window === 'undefined') return EMPTY_SEARCH;

  return {
    keyword: sessionStorage.getItem(KEYWORD_STORAGE_KEY) ?? '',
    location: sessionStorage.getItem(LOCATION_STORAGE_KEY) ?? '',
  };
};

let currentSearch = readStoredSearch();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => currentSearch;
const getServerSnapshot = () => EMPTY_SEARCH;

export const useCandidateJobSearch = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const saveCandidateJobSearch = (keyword: string, location: string) => {
  if (typeof window === 'undefined') return;

  sessionStorage.setItem(KEYWORD_STORAGE_KEY, keyword);
  sessionStorage.setItem(LOCATION_STORAGE_KEY, location);
  currentSearch = { keyword, location };
  listeners.forEach((listener) => listener());
};

export const clearCandidateJobSearch = () => {
  if (typeof window === 'undefined') return;

  sessionStorage.removeItem(KEYWORD_STORAGE_KEY);
  sessionStorage.removeItem(LOCATION_STORAGE_KEY);
  currentSearch = EMPTY_SEARCH;
  listeners.forEach((listener) => listener());
};
