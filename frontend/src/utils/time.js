import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(duration);
dayjs.extend(relativeTime);

export default dayjs;

export function formatTime(date) {
  if (!date) return '-';
  return dayjs(date).format('hh:mm A');
}

export function formatDate(date) {
  if (!date) return '-';
  return dayjs(date).format('MMM D, YYYY');
}

export function formatDateTime(date) {
  if (!date) return '-';
  return dayjs(date).format('MMM D, YYYY hh:mm A');
}

export function formatDuration(minutes) {
  if (minutes == null || minutes < 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatDurationLive(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function getLiveOutsideSeconds(leaveTime, actualReturnTime = null) {
  const end = actualReturnTime ? dayjs(actualReturnTime) : dayjs();
  return Math.max(0, end.diff(dayjs(leaveTime), 'second'));
}

export const STATUS_COLORS = {
  returned: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  near_return: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  overdue: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  outside: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  scheduled: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  late: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export const STATUS_LABELS = {
  returned: 'Returned',
  near_return: 'Near Return',
  overdue: 'Overdue',
  outside: 'Outside',
  scheduled: 'Scheduled',
  late: 'Late',
};
