import { authAPI } from './api';

class AuthService {
  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!localStorage.getItem('accessToken');
  }

  /**
   * Get current user from localStorage
   */
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  /**
   * Sign up a new user
   */
  async signup(email, password, confirmPassword) {
    try {
      const response = await authAPI.signup(email, password, confirmPassword);
      this.setAuthData(response.data.user, response.data.tokens);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || error;
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      const response = await authAPI.login(email, password);
      this.setAuthData(response.data.user, response.data.tokens);
      return response.data;
    } catch (error) {
      throw error.response?.data?.error || error;
    }
  }

  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  /**
   * Set authentication data in localStorage
   */
  setAuthData(user, tokens) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  }

  /**
   * Get current user from API and update localStorage
   */
  async refreshUserData() {
    try {
      const response = await authAPI.getMe();
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data.user;
    } catch (error) {
      // If get user fails, logout
      this.logout();
      throw error;
    }
  }

  /**
   * Get access token
   */
  getAccessToken() {
    return localStorage.getItem('accessToken');
  }
}

export default new AuthService();
