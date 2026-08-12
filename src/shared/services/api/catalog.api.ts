import api from './index';

export interface ContactSettings {
  address: string;
  phone: string;
  email: string;
  updatedAt?: string;
}

export interface ContactSettingsResponse {
  ok: boolean;
  contact: ContactSettings;
}

export const catalogApi = {
  getBrands: (): Promise<{ ok: boolean; brands: any[] }> =>
    api.get('/api/v1/catalog/brands') as any,
  getContactSettings: (): Promise<ContactSettingsResponse> =>
    api.get('/api/v1/catalog/contact-settings') as any,
};

