import { create } from 'zustand';
import api from '../lib/api';

const defaultPagination = {
  page: 1,
  limit: 2,
  total: 0,
  totalPages: 0,
  hasMore: false,
  search: '',
};

const createBaseState = () => ({
  entries: [],
  allEntries: [],
  loading: false,
  hydrated: false,
  pagination: { ...defaultPagination },
});

const useVaultStore = create((set, get) => ({
  ...createBaseState(),
  async fetchEntries(options = {}) {
    const state = get();
    const nextSearch = options.search ?? state.pagination.search ?? defaultPagination.search;
    const nextPage = options.page ?? state.pagination.page ?? defaultPagination.page;
    const nextLimit = options.limit ?? state.pagination.limit ?? defaultPagination.limit;

    if (state.loading && !options.force) return;

    const shouldSkipApi = state.hydrated && !options.force && !options.append;
    let incomingEntries = [];

    if (!shouldSkipApi) {
      set({ loading: true });
      try {
        const response = await api.get('/vault');
        const payload = response.data?.data;
        incomingEntries = Array.isArray(payload) ? payload : payload?.entries || [];
      } catch (error) {
        set({ loading: false });
        throw error;
      }
    } else {
      incomingEntries = state.allEntries;
    }

    const combinedEntries = options.append ? [...state.allEntries, ...incomingEntries] : incomingEntries;
    const filteredEntries = nextSearch
      ? combinedEntries.filter((entry) =>
          Object.values(entry).some((value) =>
            String(value).toLowerCase().includes(nextSearch.toLowerCase())
          )
        )
      : combinedEntries;

    const total = filteredEntries.length;
    const start = (nextPage - 1) * nextLimit;
    const pageItems = filteredEntries.slice(start, start + nextLimit);
    const totalPages = total ? Math.ceil(total / nextLimit) : 0;
    const hasMore = start + pageItems.length < total;

    const finalPagination = {
      page: nextPage,
      limit: nextLimit,
      total,
      totalPages,
      hasMore,
      search: nextSearch,
    };

    set({
      entries: pageItems,
      allEntries: combinedEntries,
      loading: false,
      hydrated: true,
      pagination: finalPagination,
    });
    return { entries: pageItems, pagination: finalPagination };
  },
  async addEntry(payload) {
    const state = get();
    set({ loading: true });
    try {
      await api.post('/vault', payload);
      await get().fetchEntries({ page: 1, search: state.pagination.search, force: true });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  async updateEntry(entryId, payload) {
    const state = get();
    set({ loading: true });
    try {
      await api.put(`/vault/${entryId}`, payload);
      await get().fetchEntries({ page: state.pagination.page, search: state.pagination.search, force: true });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  async deleteEntry(entryId) {
    const state = get();
    set({ loading: true });
    try {
      await api.delete(`/vault/${entryId}`);
      const nextPage = state.pagination.page;
      await get().fetchEntries({ page: nextPage, search: state.pagination.search, force: true });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  async loadMore() {
    const state = get();
    if (!state.pagination.hasMore || state.loading) return;
    await get().fetchEntries({ page: state.pagination.page + 1 });
  },
  reset() {
    set({ ...createBaseState() });
  },
}));

export const resetVaultStore = () => {
  useVaultStore.getState().reset();
};

export default useVaultStore;
