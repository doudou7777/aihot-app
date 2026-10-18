import {
  fetchDailyByDate,
  fetchDailies,
  fetchHotTopics,
  fetchLatestDaily,
  fetchMonthlies,
  fetchMonthly,
  fetchStory,
  fetchWeeklies,
  fetchWeekly,
} from '../api'
import { useRemote } from './useRemote'

const ARCHIVE_LIMIT = 30

export function useHotTopics() {
  return useRemote(() => fetchHotTopics(), [])
}

export function useDailyReport(date) {
  return useRemote(() => (date ? fetchDailyByDate(date) : fetchLatestDaily()), [date])
}

export function useDailyArchive() {
  return useRemote(() => fetchDailies({ limit: ARCHIVE_LIMIT }), [])
}

export function useWeeklyReport(week) {
  return useRemote(() => fetchWeekly(week), [week])
}

export function useWeeklyArchive() {
  return useRemote(() => fetchWeeklies({ limit: ARCHIVE_LIMIT }), [])
}

export function useMonthlyReport(month) {
  return useRemote(() => fetchMonthly(month), [month])
}

export function useMonthlyArchive() {
  return useRemote(() => fetchMonthlies({ limit: ARCHIVE_LIMIT }), [])
}

export function useStory(publicId) {
  return useRemote(() => fetchStory(publicId), [publicId], { enabled: Boolean(publicId) })
}
