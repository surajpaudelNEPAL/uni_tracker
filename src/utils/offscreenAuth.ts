export async function setupOffscreenDocument() {
  if (typeof chrome === 'undefined' || !chrome.offscreen) {
    throw new Error('Offscreen API is not available.');
  }

  const runtime = chrome.runtime as any;
  if (!runtime.getContexts) {
    // Fallback if getContexts is not supported by the browser yet
    const clients = await (globalThis as any).clients?.matchAll();
    if (clients && clients.some((c: any) => c.url.includes('offscreen.html'))) return;
  } else {
    const existingContexts = await runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [chrome.runtime.getURL('offscreen.html')]
    });
    if (existingContexts.length > 0) {
      return;
    }
  }

  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: [chrome.offscreen.Reason.USER_MEDIA || chrome.offscreen.Reason.DOM_SCRAPING || 'USER_AUTHENTICATION' as any],
    justification: 'To authenticate via Firebase Google popup.'
  });
}

export async function signInWithGoogleOffscreen(): Promise<{ accessToken: string | null }> {
  try {
    await setupOffscreenDocument();

    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        target: 'offscreen',
        type: 'sign-in-with-popup'
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (response && response.success) {
          resolve({ accessToken: response.accessToken });
        } else {
          reject(new Error(response?.error || 'Authentication failed from offscreen.'));
        }
      });
    });
  } catch (error) {
    throw error;
  }
}
