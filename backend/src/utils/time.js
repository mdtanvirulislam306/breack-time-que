import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

export default dayjs;

export function formatDuration(minutes) {
  if (minutes == null || minutes < 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getCurrentOutsideMinutes(leaveTime, actualReturnTime = null) {
  const end = actualReturnTime ? dayjs(actualReturnTime) : dayjs();
  return Math.max(0, end.diff(dayjs(leaveTime), 'minute'));
}

export function getLiveStatus(booking) {
  if (booking.status === 'returned' || booking.status === 'late') {
    return 'returned';
  }
  const now = dayjs();
  const expected = dayjs(booking.expectedReturnTime);
  const leave = dayjs(booking.leaveTime);

  if (booking.status === 'scheduled' && now.isBefore(leave)) {
    return 'scheduled';
  }
  if (now.isAfter(expected)) {
    return 'overdue';
  }
  const minutesToReturn = expected.diff(now, 'minute');
  if (minutesToReturn <= 5) {
    return 'near_return';
  }
  return 'outside';
}

export function computeBookingStatusOnReturn(expectedReturnTime, actualReturnTime) {
  const lateMinutes = Math.max(0, dayjs(actualReturnTime).diff(dayjs(expectedReturnTime), 'minute'));
  return {
    status: lateMinutes > 0 ? 'late' : 'returned',
    lateDurationMinutes: lateMinutes,
  };
}

export function parseDateTime(dateStr, timeStr) {
  return dayjs(`${dateStr} ${timeStr}`).toDate();
}
