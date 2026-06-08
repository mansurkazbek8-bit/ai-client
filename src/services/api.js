const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

function getToken() {
  return localStorage.getItem('api_token') || '';
}

function authHeaders(extra = {}) {
  return {
    'X-Api-Key': getToken(),
    ...extra,
  };
}

async function handleResponse(res) {
  if (res.status === 401) throw { status: 401, message: 'Неверный API токен.' };
  if (res.status === 400) throw { status: 400, message: 'Неверный запрос. Проверьте введённые данные.' };
  if (res.status === 403) throw { status: 403, message: 'Квота исчерпана. Попробуйте снова в следующем месяце или увеличьте квоту.' };
  if (res.status === 503) throw { status: 503, message: 'Сервис временно недоступен. Попробуйте позже.' };
  if (!res.ok) throw { status: res.status, message: `Ошибка сервера: ${res.status}` };
  return res.json();
}

// Chat
export async function startConversation(prompt) {
  const res = await fetch(`${BASE_URL}/api/chat/conversation`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  return handleResponse(res);
}

export async function continueConversation(conversationId, prompt) {
  const res = await fetch(`${BASE_URL}/api/chat/conversation/${conversationId}`, {
    method: 'PUT',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  return handleResponse(res);
}

export async function getConversationResponse(conversationId) {
  const res = await fetch(`${BASE_URL}/api/chat/conversation/${conversationId}`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// Image Generation
export async function generateImage(textPrompt) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/generate`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text_prompt: textPrompt }),
  });
  return handleResponse(res);
}

export async function getJobStatus(jobId) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/status/${jobId}`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function getJobResult(jobId) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/result/${jobId}`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function upscaleImage(resourceId) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/upscale`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ resource_id: resourceId }),
  });
  return handleResponse(res);
}

export async function zoomInImage(resourceId) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/zoom/in`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ resource_id: resourceId }),
  });
  return handleResponse(res);
}

export async function zoomOutImage(resourceId) {
  const res = await fetch(`${BASE_URL}/api/imagegeneration/zoom/out`, {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ resource_id: resourceId }),
  });
  return handleResponse(res);
}

// Image Recognition
export async function recognizeObjects(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  const res = await fetch(`${BASE_URL}/api/imagerecognition/recognize`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  return handleResponse(res);
}
