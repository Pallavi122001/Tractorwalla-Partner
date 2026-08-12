export const getErrorMessage = (error: any, fallback = 'Something went wrong'): string => {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (typeof error === 'object') {
    if (error.message && typeof error.message === 'string') return error.message;
    if (error.error && typeof error.error === 'string') return error.error;
    if (error.msg && typeof error.msg === 'string') return error.msg;

    if (error.error && typeof error.error === 'object') {
      if (error.error.message && typeof error.error.message === 'string') return error.error.message;
      if (error.error.error && typeof error.error.error === 'string') return error.error.error;
    }
  }
  return fallback;
};

export const getSuccessMessage = (data: any, fallback = 'Success'): string => {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data === 'object') {
    if (data.message && typeof data.message === 'string') return data.message;
    if (data.msg && typeof data.msg === 'string') return data.msg;
  }
  return fallback;
};
