import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { catalogApi, ContactSettings, ContactSettingsResponse } from '@api';

export const DEFAULT_CONTACT: ContactSettings = {
  address: '',
  phone: '',
  email: '',
};

export const useContactSettings = (
  options?: Omit<UseQueryOptions<ContactSettingsResponse, Error, ContactSettingsResponse>, 'queryKey' | 'queryFn'>
) =>
  useQuery<ContactSettingsResponse, Error>({
    queryKey: ['catalog', 'contact-settings'],
    queryFn: () => catalogApi.getContactSettings(),
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
    ...options,
  });

export default useContactSettings;
