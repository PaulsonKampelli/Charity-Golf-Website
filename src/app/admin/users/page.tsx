'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [winners, setWinners] = useState<any[]>([])
  const [tab, setTab] = useState<'users' | 'winners'>('users')
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data: userData } = await supabase.from('users').select('*').order('created_at', { ascending: false })
    if (userData) setUsers(userData)

    const { data: winnerData } = await supabase
      .from('draw_results')
      .select('*, users(email, name)')
      .order('created_at', { ascending: false })
    if (winnerData) setWinners(winnerData)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const verifyWinner = async (id: string, status: 'approved' | 'rejected') => {
    await supabase.from('draw_results').update({ verification_status: status }).eq('id', id)
    fetchData()
  }

  const markPaid = async (id: string) => {
    await supabase.from('draw_results').update({ payout_status: 'paid' }).eq('id', id)
    fetchData()
  }

  const [expandedUser, setExpandedUser] = useState<string | null>(null)
  const [userScores, setUserScores] = useState<any[]>([])

  const fetchUserScores = async (userId: string) => {
    const { data } = await supabase.from('golf_scores').select('*').eq('user_id', userId).order('date', { ascending: false })
    if (data) setUserScores(data)
    setExpandedUser(userId)
  }

  const deleteScore = async (scoreId: string) => {
    if (!confirm('Are you sure you want to delete this score?')) return
    await supabase.from('golf_scores').delete().eq('id', scoreId)
    if (expandedUser) fetchUserScores(expandedUser)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-syne font-bold text-white">Users & Winners</h1>
      {/* ... tabs ... */}

      <div className="flex border-b border-gray-800">
        <button 
          onClick={() => setTab('users')}
          className={`px-8 py-4 font-bold transition-colors ${tab === 'users' ? 'text-green-500 border-b-2 border-green-500' : 'text-gray-400 hover:text-white'}`}
        >
          All Users ({users.length})
        </button>
        <button 
          onClick={() => setTab('winners')}
          className={`px-8 py-4 font-bold transition-colors ${tab === 'winners' ? 'text-green-500 border-b-2 border-green-500' : 'text-gray-400 hover:text-white'}`}
        >
          Winners Queue ({winners.length})
        </button>
      </div>

      {tab === 'users' ? (
        <div className="bg-[#0A1128] rounded-2xl border border-gray-800 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#121E3B] text-gray-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Subscription</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Joined</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((u) => (
                <React.Fragment key={u.id}>
                  <tr className="hover:bg-gray-800/50 transition-colors">
                    <td className="p-4">
                      <p className="font-bold">{u.name || 'Anonymous'}</p>
                      <p className="text-sm text-gray-500">{u.email}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${u.subscription_status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {u.subscription_status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-400">{u.role}</td>
                    <td className="p-4 text-sm text-gray-400">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="p-4 space-x-2">
                      <button 
                        onClick={() => expandedUser === u.id ? setExpandedUser(null) : fetchUserScores(u.id)}
                        className="text-xs bg-[#121E3B] hover:bg-gray-700 border border-gray-700 text-white px-3 py-1 rounded font-bold transition-colors"
                      >
                        {expandedUser === u.id ? 'Hide Scores' : 'View Scores'}
                      </button>
                      {u.subscription_status !== 'active' && (
                        <button 
                          onClick={async () => {
                            const { error } = await supabase.from('users').update({ subscription_status: 'active' }).eq('id', u.id)
                            if (error) alert(error.message)
                            else fetchData()
                          }}
                          className="text-xs bg-green-500/10 hover:bg-green-500/20 text-green-500 px-3 py-1 rounded font-bold transition-colors"
                        >
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                  {expandedUser === u.id && (
                    <tr className="bg-[#050A18]">
                      <td colSpan={5} className="p-6">
                        <div className="bg-[#121E3B] p-4 rounded-xl border border-gray-800">
                          <h4 className="text-sm font-bold text-gray-400 uppercase mb-4">Golf Scores</h4>
                          {userScores.length === 0 ? (
                            <p className="text-sm text-gray-500">No scores logged yet.</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {userScores.map(s => (
                                <div key={s.id} className="flex justify-between items-center bg-[#0A1128] p-3 rounded-lg border border-gray-700">
                                  <div>
                                    <p className="font-bold text-green-500">{s.score} pts</p>
                                    <p className="text-xs text-gray-500">{new Date(s.date).toLocaleDateString()}</p>
                                  </div>
                                  <button onClick={() => deleteScore(s.id)} className="text-red-500 hover:text-red-400 text-xs font-bold uppercase">Delete</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-[#0A1128] rounded-2xl border border-gray-800 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#121E3B] text-gray-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Winner</th>
                <th className="p-4 font-semibold">Prize</th>
                <th className="p-4 font-semibold">Verification</th>
                <th className="p-4 font-semibold">Payout</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {winners.map((w) => (
                <tr key={w.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="p-4">
                    <p className="font-bold">{w.users?.name || 'Anonymous'}</p>
                    <p className="text-sm text-gray-500">{w.users?.email}</p>
                    {w.proof_url && (
                      <a href={w.proof_url} target="_blank" className="text-blue-500 text-xs underline mt-1 inline-block">View Proof</a>
                    )}
                  </td>
                  <td className="p-4 font-syne text-lg text-green-400">${Number(w.prize_amount).toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${w.verification_status === 'approved' ? 'bg-green-500/10 text-green-500' : w.verification_status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                      {w.verification_status}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${w.payout_status === 'paid' ? 'bg-blue-500/10 text-blue-500' : 'bg-gray-500/10 text-gray-500'}`}>
                      {w.payout_status}
                    </span>
                  </td>
                  <td className="p-4 space-x-2">
                    {w.verification_status === 'pending' && (
                      <>
                        <button onClick={() => verifyWinner(w.id, 'approved')} className="text-xs bg-green-500 text-black px-3 py-1 rounded font-bold">Approve</button>
                        <button onClick={() => verifyWinner(w.id, 'rejected')} className="text-xs bg-red-500 text-white px-3 py-1 rounded font-bold">Reject</button>
                      </>
                    )}
                    {w.verification_status === 'approved' && w.payout_status === 'pending' && (
                      <button onClick={() => markPaid(w.id)} className="text-xs bg-blue-500 text-white px-3 py-1 rounded font-bold">Mark Paid</button>
                    )}
                  </td>
                </tr>
              ))}
              {winners.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">No winners to show yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
