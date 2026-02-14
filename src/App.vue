<template>
  <div class="app-container">
    <div v-if="isLoading" class="loading-state">
      <div class="loading-text">Loading...</div>
    </div>
    
    <div v-else-if="error" class="error-state">
      <div class="error-title">Oops!</div>
      <div class="error-message">Something went wrong</div>
      <div class="error-sub-message">{{ error.message }}</div>
    </div>
    
    <div v-else class="main-card-wrapper">
      <img 
        src="https://cdn.auth0.com/quantum-assets/dist/latest/logos/auth0/auth0-lockup-en-ondark.png" 
        alt="Auth0 Logo" 
        class="auth0-logo"
        @error="handleImageError"
      />
      <h1 class="main-title">Welcome to Vue0</h1>
      
      <div v-if="isAuthenticated" class="logged-in-section">
        <div class="logged-in-message">✅ Successfully authenticated!</div>
        
        <!-- Navigation Tabs -->
        <div class="nav-tabs">
          <button 
            @click="currentView = 'profile'" 
            class="tab-button"
            :class="{ active: currentView === 'profile' }"
          >
            👤 Profile
          </button>
          <button 
            @click="currentView = 'mfa'" 
            class="tab-button"
            :class="{ active: currentView === 'mfa' }"
          >
            🔐 MFA Manager
          </button>
        </div>
        
        <!-- Profile View -->
        <div v-if="currentView === 'profile'">
          <h2 class="profile-section-title">Your Profile</h2>
          <div class="profile-card">
            <UserProfile />
          </div>
          <LogoutButton />
        </div>
        
        <!-- MFA Manager View -->
        <div v-else-if="currentView === 'mfa'">
          <MFAManager />
        </div>
      </div>
      
      <div v-else class="action-card">
        <p class="action-text">Get started by signing in to your account</p>
        <LoginButton />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth0 } from '@auth0/auth0-vue'
import LoginButton from './components/LoginButton.vue'
import LogoutButton from './components/LogoutButton.vue'
import UserProfile from './components/UserProfile.vue'
import MFAManager from './components/MFAManager.vue'

const { isAuthenticated, isLoading, error } = useAuth0()
const currentView = ref<'profile' | 'mfa'>('profile')

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  target.style.display = 'none'
}
</script>

<style scoped>
.nav-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  justify-content: center;
}

.tab-button {
  padding: 0.75rem 2rem;
  font-size: 1.1rem;
  font-weight: 600;
  border: 2px solid #2d313c;
  background-color: #2d313c;
  color: #a0aec0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-button:hover {
  background-color: #3d4250;
  border-color: #4d5260;
}

.tab-button.active {
  background-color: #63b3ed;
  border-color: #63b3ed;
  color: #1a1e27;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 179, 237, 0.3);
}

@media (max-width: 600px) {
  .nav-tabs {
    flex-direction: column;
  }
  
  .tab-button {
    width: 100%;
  }
}
</style>

