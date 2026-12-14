import { APIRequestContext, APIResponse } from '@playwright/test';

export interface AppointmentPayload {
  patient_name?: string;
  provider?: string;
  date?: string;
  time?: string;
  reason?: string;
}

/**
 * Thin, typed client over the appointment REST API. Keeping HTTP details in
 * one place means the API tests read as behavior, not plumbing.
 */
export class AppointmentApiClient {
  constructor(private readonly request: APIRequestContext) {}

  create(payload: AppointmentPayload): Promise<APIResponse> {
    return this.request.post('/api/appointments', { data: payload });
  }

  get(id: number | string): Promise<APIResponse> {
    return this.request.get(`/api/appointments/${id}`);
  }

  list(patient?: string): Promise<APIResponse> {
    const query = patient ? `?patient=${encodeURIComponent(patient)}` : '';
    return this.request.get(`/api/appointments${query}`);
  }

  remove(id: number | string): Promise<APIResponse> {
    return this.request.delete(`/api/appointments/${id}`);
  }

  providers(): Promise<APIResponse> {
    return this.request.get('/api/providers');
  }
}
