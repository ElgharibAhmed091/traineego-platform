/**
 * API Configuration
 * Central configuration for all API calls from the frontend
 */

const API_CONFIG = {
  BASE_URL: 'http://localhost:3000/api/v1',
  TIMEOUT: 30000, // 30 seconds
};

/**
 * API Helper Functions
 */
class APIClient {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.token = this.getToken();
  }

  /**
   * Get auth token from localStorage
   */
  getToken() {
    return localStorage.getItem('authToken');
  }

  /**
   * Set auth token in localStorage
   */
  setToken(token) {
    localStorage.setItem('authToken', token);
    this.token = token;
  }

  /**
   * Remove auth token from localStorage
   */
  removeToken() {
    localStorage.removeItem('authToken');
    this.token = null;
  }

  /**
   * Get user data from localStorage
   */
  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Set user data in localStorage
   */
  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Remove user data from localStorage
   */
  removeUser() {
    localStorage.removeItem('user');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.token;
  }

  /**
   * Make API request
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add auth token if available
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          message: data.message || data.error?.message || 'Request failed',
          data: data
        };
      }

      return data;
    } catch (error) {
      // Handle network errors
      if (!error.status) {
        throw {
          status: 0,
          message: 'Network error. Please check your connection.',
          data: null
        };
      }
      throw error;
    }
  }

  /**
   * GET request
   */
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  /**
   * POST request
   */
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PATCH request
   */
  async patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // ==================== AUTH ENDPOINTS ====================

  /**
   * Login
   */
  async login(email, password) {
    const response = await this.post('/auth/login', { email, password });
    console.log('Full login response:', response);
    
    // Handle different response structures
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session && session.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  /**
   * Register Student
   */
  async registerStudent(data) {
    const response = await this.post('/auth/register', { ...data, role: 'student' });
    console.log('Full register response:', response);
    
    // Handle different response structures
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session && session.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  /**
   * Register Company
   */
  async registerCompany(data) {
    const response = await this.post('/auth/register', { ...data, role: 'company' });
    console.log('Full register response:', response);
    
    // Handle different response structures
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session && session.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  /**
   * Logout
   */
  async logout() {
    try {
      await this.post('/auth/logout');
    } finally {
      this.removeToken();
      this.removeUser();
    }
  }

  // ==================== INTERNSHIP ENDPOINTS ====================

  /**
   * Get all internships (with filters)
   */
  async getInternships(filters = {}) {
    return this.get('/internships', filters);
  }

  /**
   * Get internship by ID
   */
  async getInternshipById(id) {
    return this.get(`/internships/${id}`);
  }

  /**
   * Create internship (Company only)
   */
  async createInternship(data) {
    return this.post('/internships', data);
  }

  /**
   * Update internship (Company only)
   */
  async updateInternship(id, data) {
    return this.patch(`/internships/${id}`, data);
  }

  /**
   * Delete internship (Company only)
   */
  async deleteInternship(id) {
    return this.delete(`/internships/${id}`);
  }

  /**
   * Get company's internships
   */
  async getMyInternships() {
    return this.get('/internships/my-internships');
  }

  /**
   * Get internship statistics (Company only)
   */
  async getInternshipStats() {
    return this.get('/internships/stats');
  }

  // ==================== APPLICATION ENDPOINTS ====================

  /**
   * Create application (Student only)
   */
  async createApplication(data) {
    return this.post('/applications', data);
  }

  /**
   * Get student's applications
   */
  async getMyApplications(filters = {}) {
    return this.get('/applications/my-applications', filters);
  }

  /**
   * Get application by ID
   */
  async getApplicationById(id) {
    return this.get(`/applications/${id}`);
  }

  /**
   * Get applications for an internship (Company only)
   */
  async getInternshipApplications(internshipId, filters = {}) {
    return this.get(`/applications/internship/${internshipId}`, filters);
  }

  /**
   * Update application status (Company only)
   */
  async updateApplicationStatus(id, status, rejectionReason = null) {
    const payload = { status };
    
    // Only include rejection_reason if it has a value (not null, not empty)
    if (rejectionReason) {
      payload.rejection_reason = rejectionReason;
    }
    
    return this.patch(`/applications/${id}/status`, payload);
  }

  /**
   * Withdraw application (Student only)
   */
  async withdrawApplication(id) {
    return this.patch(`/applications/${id}/withdraw`);
  }

  /**
   * Get application statistics
   */
  async getApplicationStats() {
    return this.get('/applications/stats');
  }
}

// Create global API client instance
const api = new APIClient();

/**
 * Helper function to handle errors and show user-friendly messages
 */
function handleAPIError(error, fallbackMessage = 'An error occurred') {
  console.error('API Error:', error);
  
  let message = fallbackMessage;
  
  if (error.status === 401) {
    message = 'Please login to continue';
    // Redirect to login page
    setTimeout(() => {
      window.location.href = '/Students/Student Login.html';
    }, 2000);
  } else if (error.status === 403) {
    message = 'You do not have permission to perform this action';
  } else if (error.status === 404) {
    message = 'The requested resource was not found';
  } else if (error.status === 409) {
    message = error.message || 'Conflict: You have reached the maximum of 4 active applications';
  } else if (error.message) {
    message = error.message;
  }
  
  return message;
}

/**
 * Helper function to check authentication and redirect if needed
 */
function requireAuth(redirectUrl = '/Students/Student Login.html') {
  if (!api.isAuthenticated()) {
    alert('Please login to continue');
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

/**
 * Helper function to check if user has specific role
 */
function requireRole(role, redirectUrl = '/') {
  const user = api.getUser();
  if (!user || user.role !== role) {
    alert(`This page is only accessible to ${role}s`);
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}
