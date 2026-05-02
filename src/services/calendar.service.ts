export class CalendarService {
  private static token: string | null = null;

  static async getToken(): Promise<string> {
    if (this.token) return this.token;

    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError || !token) {
          reject(new Error(chrome.runtime.lastError?.message || 'Failed to grant Calendar permissions.'));
          return;
        }
        this.token = token;
        resolve(token);
      });
    });
  }

  static async addDeadlineEvent(universityName: string, deadlineDate: string): Promise<boolean> {
    try {
      const token = await this.getToken();
      
      const event = {
        summary: `University Deadline: ${universityName}`,
        description: `Application deadline for ${universityName}`,
        start: {
          date: deadlineDate, // Format: YYYY-MM-DD
        },
        end: {
          date: deadlineDate,
        }
      };

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          this.token = null; // Token expired or insufficient scope
          throw new Error('Permission denied. You may be missing Calendar permissions.');
        }
        throw new Error('Failed to add event to Google Calendar');
      }

      return true;
    } catch (error: any) {
      console.error('Calendar error:', error);
      throw error;
    }
  }
}
