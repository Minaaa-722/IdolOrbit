import { create } from 'zustand';
import type { Schedule } from '../types.d';
import schedulesData from '../../data/schedules';

export interface FilterState {
  /** 全部行程数据 */
  schedules: Schedule[];
  /** 选中的爱豆名称列表（空数组表示全部） */
  selectedIdols: string[];
  /** 选中的日期范围（null 表示不限） */
  dateRange: { start: string; end: string } | null;
  /** 筛选后的结果 */
  filteredSchedules: Schedule[];
  /** 所有爱豆列表（用于下拉） */
  idolList: string[];

  setSelectedIdols: (ids: string[]) => void;
  setDateRange: (range: { start: string; end: string } | null) => void;
  clearFilters: () => void;
}

/** 执行筛选 */
function computeFiltered(
  schedules: Schedule[],
  selectedIdols: string[],
  dateRange: { start: string; end: string } | null,
): Schedule[] {
  return schedules.filter((s) => {
    if (selectedIdols.length > 0 && !selectedIdols.includes(s.idolName)) {
      return false;
    }
    if (dateRange) {
      if (dateRange.start && s.date < dateRange.start) return false;
      if (dateRange.end && s.date > dateRange.end) return false;
    }
    return true;
  });
}

const useStore = create<FilterState>((set) => {
  const schedules = schedulesData;
  const idolList = [...new Set(schedules.map((s) => s.idolName))];

  return {
    schedules,
    selectedIdols: [],
    dateRange: null,
    filteredSchedules: schedules,
    idolList,

    setSelectedIdols: (selectedIdols) =>
      set((state) => ({
        selectedIdols,
        filteredSchedules: computeFiltered(state.schedules, selectedIdols, state.dateRange),
      })),

    setDateRange: (dateRange) =>
      set((state) => ({
        dateRange,
        filteredSchedules: computeFiltered(state.schedules, state.selectedIdols, dateRange),
      })),

    clearFilters: () =>
      set({ selectedIdols: [], dateRange: null, filteredSchedules: schedules }),
  };
});

export default useStore;