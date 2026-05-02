export interface University {
  id: number;
  name: string;
  country: string;
  link?: string;
  deadline: string;
  priority: boolean;
  scholarshipLink?: string;
  criteriaLink?: string;
  applyLink?: string;
  richNotes?: string;
  customData?: Record<string, string>;
}

export interface UniversityFormData extends Omit<University, 'id'> {
  id?: number;
}

export interface DeadlineStatus {
  statusClass: 'status-urgent' | 'status-warn' | 'status-safe' | 'status-passed';
  textClass: 'text-urgent' | 'text-warn' | 'text-safe' | 'text-passed';
  message: string;
  daysLeft: number;
}

export interface QuickLink {
  href: string;
  label: string;
  icon: string;
  className: string;
}
