/**
 * Extracts user-safe error details from an axios error without ever surfacing stack traces.
 */
export function parseApiError(error, fallbackMessage = 'Request failed. Please try again.') {
  const data = error?.response?.data;
  const statusCode = data?.statusCode || error?.response?.status || 0;

  let message = fallbackMessage;
  if (typeof data?.message === 'string' && data.message.trim()) {
    message = data.message;
  } else if (error?.request && !error?.response) {
    message = 'Cannot reach the NearAid server. Check that the backend is running on port 5000.';
  }

  const fieldErrors = {};
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return {
    statusCode,
    message,
    fieldErrors,
  };
}
