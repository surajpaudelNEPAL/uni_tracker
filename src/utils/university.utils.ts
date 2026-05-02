import type { University } from '../types/university';

export function sortUniversities(universities: University[]): University[] {
  return [...universities].sort((a, b) => {
    // Priority first
    if (a.priority && !b.priority) return -1;
    if (!a.priority && b.priority) return 1;

    // Then by deadline
    const dateA = new Date(a.deadline).getTime();
    const dateB = new Date(b.deadline).getTime();
    return dateA - dateB;
  });
}

export function validateUniversityData(data: Partial<University>): string[] {
  const errors: string[] = [];

  if (!data.name?.trim()) {
    errors.push('University name is required');
  }

  if (!data.country?.trim()) {
    errors.push('Country is required');
  }

  if (!data.deadline) {
    errors.push('Deadline is required');
  }

  return errors;
}
