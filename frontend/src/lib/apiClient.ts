const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const JSON_TYPE = 'application/json';


export class APIClient {
  async request(endpoint: string, method: string, body?: string) {
    // May implement JWT token...
    // const token = auth && this.getAccessToken ? await this.getAccessToken() : null;

    const url = `${API_BASE_URL}${endpoint}`;
    const init: RequestInit = {
      method,
      headers: {
        'Content-Type': JSON_TYPE,
        // May implement later...
        // ...(token ? { Authorization: `Bearer ${token}` } : {}),
        // ...headers,
      },
    };

    if (body !== undefined) {
      init.body = body;
    }

    const response = await fetch(url, init);
    return this.parseResponse(response);
  }

  async parseResponse(response: Response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const errorMessage = data?.detail || data?.message || data?.error || `HTTP ${response.status}`;
        const error = new Error(errorMessage);
        throw error;
    }

    return data;
  }

  public get(endpoint: string) {
    return this.request(endpoint, 'GET');
  }

  public post(endpoint: string, body: string) {
    return this.request(endpoint, 'POST', body);
  }

  public patch(endpoint: string, body: string) {
    return this.request(endpoint, 'PATCH', body);
  }

  public put(endpoint: string, body: string) {
    return this.request(endpoint, 'PUT', body );
  }

  public delete(endpoint: string, body: string) {
    return this.request(endpoint, 'DELETE', body );
  }
}