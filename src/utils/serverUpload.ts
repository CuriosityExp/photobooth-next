type UploadResponse = {
  code?: string;
  error?: string;
};

function getBaseUrl(serverUrl: string) {
  const baseUrl = serverUrl?.trim();

  if (!baseUrl) {
    throw new Error('Server URL is missing. Set it in Settings.');
  }

  return baseUrl.replace(/\/+$/, '');
}

function getUploadUrl(serverUrl: string) {
  return `${getBaseUrl(serverUrl)}/api/upload`;
}

export async function uploadCapturedPhoto(filePath: string, serverUrl: string) {
  const formData = new FormData();
  const normalizedPath = filePath.startsWith('file://') ? filePath : `file://${filePath}`;

  formData.append('image', {
    uri: normalizedPath,
    name: filePath.split('/').pop() ?? 'photo.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);

  const response = await fetch(getUploadUrl(serverUrl), {
    method: 'POST',
    body: formData,
  });

  const payload = (await response.json()) as UploadResponse;

  if (!response.ok || !payload.code) {
    throw new Error(payload.error ?? 'Upload failed.');
  }

  return payload.code;
}

export function getDownloadUrl(code: string, serverUrl: string) {
  return `${getBaseUrl(serverUrl)}/api/download/${code}`;
}

export async function testServerConnection(serverUrl: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, 5000);

  try {
    const response = await fetch(getUploadUrl(serverUrl), {
      method: 'OPTIONS',
      signal: controller.signal,
    });

    if (response.status >= 500) {
      throw new Error(`Server error (${response.status}).`);
    }

    return response.status;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Connection timed out after 5s.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}