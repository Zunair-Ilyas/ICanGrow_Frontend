export const handleApiError = (error: any) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        console.error('Bad Request:', data.error);
        return 'Invalid request. Please check your input.';
      case 401:
        console.error('Unauthorized:', data.error);
        // Redirect to login
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return 'Please log in to continue.';
      case 403:
        console.error('Forbidden:', data.error);
        return 'You do not have permission to perform this action.';
      case 404:
        console.error('Not Found:', data.error);
        return 'The requested resource was not found.';
      case 500:
        console.error('Server Error:', data.error);
        return 'Server error. Please try again later.';
      default:
        console.error('API Error:', data.error);
        return data.error || 'An unexpected error occurred.';
    }
  } else if (error.request) {
    // Network error
    console.error('Network Error:', error.message);
    return 'Network error. Please check your connection.';
  } else {
    // Other error
    console.error('Error:', error.message);
    return error.message || 'An unexpected error occurred.';
  }
};
