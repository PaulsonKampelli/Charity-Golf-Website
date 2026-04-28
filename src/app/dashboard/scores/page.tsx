'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function ScoresPage() {
  const [scores, setScores] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchScores = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    const { data, error } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', session.user.id)
      .order('date', { ascending: false })
      .limit(5)

    if (data) setScores(data)
  }, [supabase])

  useEffect(() => {
    fetchScores()
  }, [fetchScores])

  const [editingScore, setEditingScore] = useState<any>(null)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const score = Number(formData.get('score'))
    const date = formData.get('date')

    const url = editingScore ? `/api/scores/${editingScore.id}` : '/api/scores'
    const method = editingScore ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score, date }),
    })

    const data = await res.json()
    if (!res.ok) {
      setError(data.error)
    } else {
      ;(e.target as HTMLFormElement).reset()
      setEditingScore(null)
      fetchScores()
    }
    setLoading(false)
  }

  const deleteScore = async (id: string) => {
    if (!confirm("Are you sure?")) return
    await supabase.from('golf_scores').delete().eq('id', id)
    fetchScores()
  }

  const startEdit = (s: any) => {
    setEditingScore(s)
    // We can't easily set the form values from here without refs or controlled inputs, 
    // so I'll just use a small trick: find the elements and set their values.
    const form = document.querySelector('form')
    if (form) {
      const scoreInput = form.querySelector('input[name="score"]') as HTMLInputElement
      const dateInput = form.querySelector('input[name="date"]') as HTMLInputElement
      if (scoreInput) scoreInput.value = s.score.toString()
      if (dateInput) dateInput.value = s.date
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-4xl font-syne font-bold text-green-500">Manage Scores</h1>
      
      <div className="bg-[#121E3B] p-6 rounded-2xl border border-gray-800 shadow-xl">
        <h2 className="text-xl mb-4 font-semibold text-white">
          {editingScore ? 'Edit Score' : 'Add New Score (Max 5)'}
        </h2>
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="number" 
            name="score" 
            min="1" max="45" 
            required
            className="bg-[#0A1128] border border-gray-700 rounded-lg p-3 text-white flex-1 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" 
            placeholder="Score (1-45)" 
          />
          <input 
            type="date" 
            name="date" 
            required
            className="bg-[#0A1128] border border-gray-700 rounded-lg p-3 text-white flex-1 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none" 
          />
          <div className="flex gap-2">
            <button 
              type="submit" 
              disabled={loading}
              className="bg-green-500 text-black px-6 py-3 rounded-lg font-bold hover:bg-green-400 transition-colors disabled:opacity-50 flex-1"
            >
              {loading ? '...' : (editingScore ? 'Save' : 'Add')}
            </button>
            {editingScore && (
              <button 
                type="button"
                onClick={() => {
                  setEditingScore(null)
                  const form = document.querySelector('form')
                  if (form) form.reset()
                }}
                className="bg-gray-700 text-white px-4 py-3 rounded-lg font-bold hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        {error && <p className="text-red-400 mt-3 text-sm">{error}</p>}
      </div>

      <div className="space-y-4">
        {scores.map((s, idx) => (
          <div key={s.id} className="bg-[#121E3B] p-4 rounded-xl flex justify-between items-center border border-gray-800 hover:border-green-500/50 transition-colors group">
            <div>
              <p className="text-2xl font-bold text-white group-hover:text-green-400 transition-colors">{s.score} pts</p>
              <p className="text-gray-400 text-sm">{new Date(s.date).toLocaleDateString()}</p>
            </div>
            <div className="space-x-4">
              <button onClick={() => startEdit(s)} className="text-blue-400 hover:text-blue-300 text-sm font-semibold">Edit</button>
              <button onClick={() => deleteScore(s.id)} className="text-red-500 hover:text-red-400 text-sm font-semibold">Delete</button>
            </div>
          </div>
        ))}
        {scores.length === 0 && (
          <div className="text-center p-8 bg-[#121E3B] rounded-2xl border border-gray-800 border-dashed">
            <p className="text-gray-500">No scores added yet. Add your latest round above!</p>
          </div>
        )}
      </div>
    </div>
  )
}

