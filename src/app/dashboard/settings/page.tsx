'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function UserSettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [charities, setCharities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data: userData } = await supabase.from('users').select('*').eq('id', session.user.id).single()
    const { data: charityData } = await supabase.from('charities').select('*').order('name')

    if (userData) setUser(userData)
    if (charityData) setCharities(charityData)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    const formData = new FormData(e.currentTarget)
    const charityId = formData.get('charityId')
    const charityPercentage = Number(formData.get('percentage'))

    const { error } = await supabase.from('users').update({
      charity_id: charityId,
      charity_percentage: charityPercentage
    }).eq('id', user.id)

    if (error) alert(error.message)
    else alert("Settings updated!")
    
    setSaving(false)
    fetchData()
  }

  if (loading) return <div className="text-white">Loading settings...</div>

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-4xl font-syne font-bold text-white">Profile Settings</h1>

      <form onSubmit={handleSave} className="bg-[#121E3B] p-8 rounded-3xl border border-gray-800 shadow-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Designated Charity</label>
          <select 
            name="charityId" 
            defaultValue={user?.charity_id || ''}
            className="w-full bg-[#0A1128] border border-gray-700 rounded-xl p-4 text-white focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none appearance-none"
          >
            <option value="">Select a Charity</option>
            {charities.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <p className="mt-2 text-xs text-gray-500">Minimum 10% of your subscription goes to this cause.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Contribution Percentage (%)</label>
          <div className="flex items-center gap-4">
            <input 
              type="range" 
              name="percentage" 
              min="10" max="100" 
              defaultValue={user?.charity_percentage || 10}
              className="flex-1 accent-green-500"
              onChange={(e) => {
                const span = document.getElementById('pct-display')
                if (span) span.innerText = e.target.value + '%'
              }}
            />
            <span id="pct-display" className="text-xl font-bold text-green-500 w-16 text-right">
              {user?.charity_percentage || 10}%
            </span>
          </div>
        </div>

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={saving}
            className="w-full bg-green-500 text-black font-bold py-4 rounded-xl hover:bg-green-400 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Update Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
