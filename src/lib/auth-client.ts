// Authentication utilities
class AuthClient {
  private token: string | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token')
    }
  }

  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        throw new Error('Login failed')
      }

      const data = await response.json()
      this.setToken(data.token)
      
      return data
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  async register(userData: {
    email: string
    password: string
    firstName: string
    lastName: string
  }): Promise<{ token: string; user: any }> {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      if (!response.ok) {
        throw new Error('Registration failed')
      }

      const data = await response.json()
      this.setToken(data.token)
      
      return data
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  }

  async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      this.clearToken()
    }
  }

  async getCurrentUser(): Promise<any | null> {
    if (!this.token) return null

    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      })

      if (!response.ok) {
        this.clearToken()
        return null
      }

      return await response.json()
    } catch (error) {
      console.error('Get current user error:', error)
      this.clearToken()
      return null
    }
  }

  async refreshToken(): Promise<string | null> {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      })

      if (!response.ok) {
        this.clearToken()
        return null
      }

      const data = await response.json()
      this.setToken(data.token)
      
      return data.token
    } catch (error) {
      console.error('Token refresh error:', error)
      this.clearToken()
      return null
    }
  }

  setToken(token: string): void {
    this.token = token
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token)
    }
  }

  getToken(): string | null {
    return this.token
  }

  clearToken(): void {
    this.token = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token')
    }
  }

  isAuthenticated(): boolean {
    return !!this.token
  }

  // Password reset functionality
  async requestPasswordReset(email: string): Promise<void> {
    try {
      const response = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        throw new Error('Password reset request failed')
      }
    } catch (error) {
      console.error('Password reset request error:', error)
      throw error
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const response = await fetch('/api/auth/password-reset/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      })

      if (!response.ok) {
        throw new Error('Password reset failed')
      }
    } catch (error) {
      console.error('Password reset error:', error)
      throw error
    }
  }

  // Profile management
  async updateProfile(updates: {
    firstName?: string
    lastName?: string
    email?: string
  }): Promise<any> {
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        throw new Error('Profile update failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Profile update error:', error)
      throw error
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      if (!response.ok) {
        throw new Error('Password change failed')
      }
    } catch (error) {
      console.error('Password change error:', error)
      throw error
    }
  }
}

// Create a singleton instance
const authClient = new AuthClient()

export default authClient

// Hook for React components
export const useAuth = () => {
  return {
    login: authClient.login.bind(authClient),
    register: authClient.register.bind(authClient),
    logout: authClient.logout.bind(authClient),
    getCurrentUser: authClient.getCurrentUser.bind(authClient),
    refreshToken: authClient.refreshToken.bind(authClient),
    setToken: authClient.setToken.bind(authClient),
    getToken: authClient.getToken.bind(authClient),
    clearToken: authClient.clearToken.bind(authClient),
    isAuthenticated: authClient.isAuthenticated.bind(authClient),
    requestPasswordReset: authClient.requestPasswordReset.bind(authClient),
    resetPassword: authClient.resetPassword.bind(authClient),
    updateProfile: authClient.updateProfile.bind(authClient),
    changePassword: authClient.changePassword.bind(authClient),
  }
}