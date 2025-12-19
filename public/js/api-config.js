/**
 * TraineeGo API Configuration
 * Central configuration for all API calls from the frontend
 * Version: 2.0.1 - Resume upload support added
 */
const API_CONFIG = {
  BASE_URL: 'http://localhost:3000/api/v1',
  TIMEOUT: 30000, // 30 seconds
};

/**
 * API Client Class
 */
class APIClient {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.token = this.getToken();
    this.user = this.getUser();
  }

  // ==================== TOKEN MANAGEMENT ====================

  getToken() {
    return localStorage.getItem('authToken');
  }

  setToken(token) {
    localStorage.setItem('authToken', token);
    this.token = token;
  }

  removeToken() {
    localStorage.removeItem('authToken');
    this.token = null;
  }

  // ==================== USER MANAGEMENT ====================

  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
    this.user = user;
  }

  removeUser() {
    localStorage.removeItem('user');
    this.user = null;
  }

  isAuthenticated() {
    return !!this.token;
  }

  getUserRole() {
    return this.user?.role || null;
  }

  // ==================== HTTP REQUEST ====================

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

  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // ==================== AUTH ENDPOINTS ====================

  async login(email, password) {
    const response = await this.post('/auth/login', { email, password });
    
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session?.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  async registerStudent(data) {
    const response = await this.post('/auth/register', {
      ...data,
      role: 'student',
      profileData: {
        first_name: data.first_name,
        last_name: data.last_name,
        university: data.university,
        major: data.major,
        graduation_year: data.graduation_year
      }
    });
    
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session?.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  async registerCompany(data) {
    const response = await this.post('/auth/register', {
      ...data,
      role: 'company',
      profileData: {
        company_name: data.company_name,
        industry: data.industry,
        company_size: data.company_size,
        website_url: data.website_url
      }
    });
    
    const session = response.data?.session || response.session;
    const user = response.data?.user || response.user;
    
    if (session?.access_token) {
      this.setToken(session.access_token);
      this.setUser(user);
    }
    
    return response;
  }

  async logout() {
    try {
      await this.post('/auth/logout');
    } finally {
      this.removeToken();
      this.removeUser();
      window.location.href = '/index.html';
    }
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  // Password reset methods
  async forgotPassword(email) {
    return this.post('/auth/forgot-password', { email });
  }

  async resetPasswordWithToken(token, password) {
    return this.post('/auth/reset-password-token', { token, password });
  }

  // ==================== STUDENT ENDPOINTS ====================

  async getStudentProfile() {
    return this.get('/students/me');
  }

  async updateStudentProfile(data) {
    return this.put('/students/me', data);
  }

  // Skills management
  async getStudentSkills() {
    return this.get('/students/me/skills');
  }

  async addStudentSkill(skillName) {
    return this.post('/students/me/skills', { skill_name: skillName });
  }

  async deleteStudentSkill(skillId) {
    return this.delete(`/students/me/skills/${skillId}`);
  }

  // Resume management
  async uploadStudentResume(file) {
    const formData = new FormData();
    formData.append('resume', file);

    const url = `${this.baseURL}/students/me/resume`;
    const headers = {};
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          message: data.message || data.error?.message || 'Upload failed',
          data: data
        };
      }

      return data;
    } catch (error) {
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

  async deleteStudentResume() {
    return this.delete('/students/me/resume');
  }

  // ==================== COMPANY ENDPOINTS ====================

  async getCompanyProfile() {
    return this.get('/companies/me');
  }

  async updateCompanyProfile(data) {
    return this.put('/companies/me', data);
  }

  async uploadCompanyLogo(file) {
    const formData = new FormData();
    formData.append('logo', file);

    const url = `${this.baseURL}/companies/me/logo`;
    const headers = {};
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          message: data.message || data.error?.message || 'Upload failed',
          data: data
        };
      }

      return data;
    } catch (error) {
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

  // ==================== INTERNSHIP ENDPOINTS ====================

  async getInternships(filters = {}) {
    return this.get('/internships', filters);
  }

  async getInternshipById(id) {
    return this.get(`/internships/${id}`);
  }

  async createInternship(data) {
    return this.post('/internships', data);
  }

  async updateInternship(id, data) {
    return this.patch(`/internships/${id}`, data);
  }

  async deleteInternship(id) {
    return this.delete(`/internships/${id}`);
  }

  async getMyInternships() {
    return this.get('/internships/my-internships');
  }

  async getInternshipStats() {
    return this.get('/internships/stats');
  }

  // ==================== APPLICATION ENDPOINTS ====================

  async createApplication(data) {
    return this.post('/applications', data);
  }

  async getMyApplications(filters = {}) {
    return this.get('/applications/my-applications', filters);
  }

  async getApplicationById(id) {
    return this.get(`/applications/${id}`);
  }

  async getInternshipApplications(internshipId, filters = {}) {
    return this.get(`/applications/internship/${internshipId}`, filters);
  }

  async updateApplicationStatus(id, status, rejectionReason = null) {
    const payload = { status };
    
    // Only include rejection_reason if it has a value (not null, not empty)
    if (rejectionReason) {
      payload.rejection_reason = rejectionReason;
    }
    
    return this.patch(`/applications/${id}/status`, payload);
  }

  async withdrawApplication(id) {
    return this.patch(`/applications/${id}/withdraw`);
  }

  async getApplicationStats() {
    return this.get('/applications/stats');
  }
}

// Create global API client instance
const api = new APIClient();

// ==================== HELPER FUNCTIONS ====================

function handleAPIError(error, fallbackMessage = 'An error occurred') {
  console.error('API Error:', error);
  
  let message = fallbackMessage;
  
  if (error.status === 401) {
    message = 'Please login to continue';
    // Only clear auth and redirect if this is a critical auth error
    // Don't redirect if we're already on a login page
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath.includes('Login') || currentPath.includes('login');
    
    if (!isLoginPage) {
      console.warn('⚠️ 401 error detected, clearing auth...');
      api.removeToken();
      api.removeUser();
      
      // Redirect after a short delay
      setTimeout(() => {
        const role = api.getUserRole();
        if (role === 'company') {
          window.location.href = '/Company/Company Login.html';
        } else {
          window.location.href = '/Students/Student Login.html';
        }
      }, 1500);
    }
  } else if (error.status === 403) {
    message = 'You do not have permission to perform this action';
  } else if (error.status === 404) {
    message = 'The requested resource was not found';
  } else if (error.status === 409) {
    message = error.message || 'You have reached the maximum of 4 active applications';
  } else if (error.message) {
    message = error.message;
  }
  
  return message;
}

function requireAuth(redirectUrl = null) {
  const token = api.getToken();
  const isAuth = api.isAuthenticated();
  
  console.log('requireAuth check:', { token: token ? 'exists' : 'missing', isAuth });
  
  if (!isAuth) {
    console.warn('❌ User not authenticated');
    if (!redirectUrl) {
      // Determine redirect based on current path
      const currentPath = window.location.pathname;
      if (currentPath.includes('/Company/')) {
        redirectUrl = '../Company/Company Login.html';
      } else if (currentPath.includes('/Students/')) {
        redirectUrl = '../Students/Student Login.html';
      } else {
        redirectUrl = './index.html';
      }
    }
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

function requireRole(requiredRole, redirectUrl = null) {
  const user = api.getUser();
  
  console.log('requireRole check:', { 
    requiredRole, 
    user: user ? { id: user.id, email: user.email, role: user.role } : null 
  });
  
  // No user data at all - redirect to login
  if (!user) {
    console.warn('❌ No user data found, redirecting to login');
    redirectToLogin(requiredRole);
    return false;
  }
  
  // Check role mismatch
  if (user.role !== requiredRole) {
    console.warn(`❌ Role mismatch: expected ${requiredRole}, got ${user.role}`);
    alert(`This page is only accessible to ${requiredRole}s. Redirecting...`);
    redirectToCorrectPortal(user.role);
    return false;
  }
  
  console.log(`✅ User authenticated as ${requiredRole}`);
  return true;
}

function redirectToLogin(role) {
  const currentPath = window.location.pathname;
  if (role === 'company' || currentPath.includes('/Company/')) {
    window.location.href = '../Company/Company Login.html';
  } else {
    window.location.href = '../Students/Student Login.html';
  }
}

function redirectToCorrectPortal(userRole) {
  if (userRole === 'company') {
    window.location.href = '../Company/Company Dashboard.html';
  } else if (userRole === 'student') {
    window.location.href = '../Students/Student Dashboard.html';
  } else {
    window.location.href = '../index.html';
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { api, handleAPIError, requireAuth, requireRole };
}

// ==================== SETTINGS HANDLER (Bug Fix #4) ====================
/**
 * Handle Settings link clicks with a "Coming Soon" modal
 * This prevents the confusing scroll-to-top behavior
 */
function initSettingsHandler() {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachSettingsHandlers);
  } else {
    attachSettingsHandlers();
  }
}

function attachSettingsHandlers() {
  // Find all Settings links in navigation
  const settingsLinks = document.querySelectorAll('nav a[href="#"]');
  
  settingsLinks.forEach(link => {
    const linkText = link.textContent.trim();
    // Only target Settings links, not other # links
    if (linkText.toLowerCase().includes('settings') || linkText.toLowerCase() === 'settings') {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        showComingSoonModal('Settings');
      });
    }
  });
}

function showComingSoonModal(featureName = 'This feature') {
  // Check if modal already exists
  let modal = document.getElementById('comingSoonModal');
  
  if (!modal) {
    // Create modal
    modal = document.createElement('div');
    modal.id = 'comingSoonModal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm';
    modal.innerHTML = `
      <div class="bg-white dark:bg-card-dark rounded-xl shadow-2xl p-8 max-w-md mx-4 transform transition-all">
        <div class="flex flex-col items-center text-center">
          <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <span class="material-symbols-outlined text-primary text-3xl">construction</span>
          </div>
          <h3 class="text-2xl font-bold font-heading text-text-primary-light dark:text-text-primary-dark mb-2">Coming Soon!</h3>
          <p class="text-text-secondary-light dark:text-text-secondary-dark mb-6">
            <span id="featureNameText">${featureName}</span> is currently under development. We're working hard to bring you this feature soon.
          </p>
          <button id="closeComingSoonModal" class="w-full h-12 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity">
            Got it
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    // Close on button click
    document.getElementById('closeComingSoonModal').addEventListener('click', () => {
      modal.remove();
    });
    
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', function escapeHandler(e) {
      if (e.key === 'Escape' && modal) {
        modal.remove();
        document.removeEventListener('keydown', escapeHandler);
      }
    });
  } else {
    // Update feature name if modal already exists
    const featureNameEl = modal.querySelector('#featureNameText');
    if (featureNameEl) {
      featureNameEl.textContent = featureName;
    }
  }
}

// Auto-initialize settings handler
initSettingsHandler();
