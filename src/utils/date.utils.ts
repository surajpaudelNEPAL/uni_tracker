import type { DeadlineStatus } from '../types/university';

export function calculateDeadlineStatus(deadline: string): DeadlineStatus {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffTime = deadlineDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      statusClass: 'status-passed',
      textClass: 'text-passed',
      message: 'Deadline passed',
      daysLeft: diffDays,
    };
  } else if (diffDays <= 7) {
    return {
      statusClass: 'status-urgent',
      textClass: 'text-urgent',
      message: `${diffDays} day${diffDays !== 1 ? 's' : ''} left!`,
      daysLeft: diffDays,
    };
  } else if (diffDays <= 30) {
    return {
      statusClass: 'status-warn',
      textClass: 'text-warn',
      message: `${diffDays} days left`,
      daysLeft: diffDays,
    };
  } else {
    return {
      statusClass: 'status-safe',
      textClass: 'text-safe',
      message: `${diffDays} days left`,
      daysLeft: diffDays,
    };
  }
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
