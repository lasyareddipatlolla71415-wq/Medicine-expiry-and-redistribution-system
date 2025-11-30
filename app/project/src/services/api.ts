import { supabase } from '../lib/supabase'

// Auth Services
export const authService = {
  async signUp(email: string, password: string, userData: any) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    })
    if (error) throw error
    return data
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  }
}

// Medicine Services (Mock implementation using localStorage)
export const medicineService = {
  async getAll() {
    const medicines = JSON.parse(localStorage.getItem('medicines') || '[]')
    return medicines.filter((m: any) => m.status === 'available')
  },

  async getMyDonations() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    if (!currentUser.id) throw new Error('Not authenticated')
    
    const medicines = JSON.parse(localStorage.getItem('medicines') || '[]')
    return medicines.filter((m: any) => m.donor_id === currentUser.id)
  },

  async getExpiring() {
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
    
    const medicines = JSON.parse(localStorage.getItem('medicines') || '[]')
    return medicines.filter((m: any) => 
      m.status === 'available' && 
      new Date(m.expiry_date) <= thirtyDaysFromNow
    )
  },

  async create(medicine: any) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    if (!currentUser.id) throw new Error('Not authenticated')
    
    const medicines = JSON.parse(localStorage.getItem('medicines') || '[]')
    const newMedicine = {
      id: Date.now().toString(),
      ...medicine,
      donor_id: currentUser.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    medicines.push(newMedicine)
    localStorage.setItem('medicines', JSON.stringify(medicines))
    
    console.log('✅ Medicine donated successfully:', newMedicine)
    return newMedicine
  },

  async update(id: string, updates: any) {
    const medicines = JSON.parse(localStorage.getItem('medicines') || '[]')
    const index = medicines.findIndex((m: any) => m.id === id)
    
    if (index === -1) throw new Error('Medicine not found')
    
    medicines[index] = { ...medicines[index], ...updates, updated_at: new Date().toISOString() }
    localStorage.setItem('medicines', JSON.stringify(medicines))
    
    return medicines[index]
  }
}

// Request Services (Mock implementation using localStorage)
export const requestService = {
  async getMyRequests() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    if (!currentUser.id) throw new Error('Not authenticated')
    
    const requests = JSON.parse(localStorage.getItem('requests') || '[]')
    return requests.filter((r: any) => r.requester_id === currentUser.id)
  },

  async create(request: any) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    if (!currentUser.id) throw new Error('Not authenticated')
    
    const requests = JSON.parse(localStorage.getItem('requests') || '[]')
    const newRequest = {
      id: Date.now().toString(),
      ...request,
      requester_id: currentUser.id,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    requests.push(newRequest)
    localStorage.setItem('requests', JSON.stringify(requests))
    
    return newRequest
  },

  async updateStatus(id: string, status: string) {
    const requests = JSON.parse(localStorage.getItem('requests') || '[]')
    const index = requests.findIndex((r: any) => r.id === id)
    
    if (index === -1) throw new Error('Request not found')
    
    requests[index] = { ...requests[index], status, updated_at: new Date().toISOString() }
    localStorage.setItem('requests', JSON.stringify(requests))
    
    return requests[index]
  }
}

// AI Predictions (mock for now)
export const aiService = {
  async getExpiryPredictions() {
    // This would integrate with your AI model
    // For now, return empty predictions to avoid showing fake data
    return {
      predictions: []
    }
  }
}