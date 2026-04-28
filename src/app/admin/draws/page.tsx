'use client'

import { useState } from 'react'

export default function AdminDrawsPage() {
  const [loading, setLoading] = useState(false)
  const [simulationResult, setSimulationResult] = useState<any>(null)
  const [drawType, setDrawType] = useState<'random' | 'algorithmic'>('random')

  const handleDraw = async (isSimulation: boolean) => {
    if (!isSimulation && !confirm("Are you sure you want to PUBLISH this draw? This action cannot be undone and emails will be sent to participants.")) {
      return
    }

    setLoading(true)
    const res = await fetch('/api/admin/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: drawType, isSimulation })
    })

    const data = await res.json()
    if (res.ok) {
      if (isSimulation) {
        setSimulationResult(data)
      } else {
        alert("Draw officially published!")
        setSimulationResult(null)
      }
    } else {
      alert("Error: " + data.error)
    }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-4xl font-syne font-bold text-white">Draw Management Console</h1>

      <div className="bg-[#0A1128] p-8 rounded-2xl border border-gray-800 shadow-xl">
        <h2 className="text-2xl font-bold mb-6 text-white">Initiate Monthly Draw</h2>
        
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-400 mb-2">Select Draw Logic</label>
          <div className="flex gap-4">
            <label className={`flex-1 border p-4 rounded-xl cursor-pointer transition-colors ${drawType === 'random' ? 'border-green-500 bg-green-500/10' : 'border-gray-700 bg-[#121E3B]'}`}>
              <input type="radio" className="hidden" checked={drawType === 'random'} onChange={() => setDrawType('random')} />
              <div className="font-bold text-white mb-1">Random Draw</div>
              <div className="text-sm text-gray-400">Standard RNG (1-45). Fair lottery style.</div>
            </label>
            <label className={`flex-1 border p-4 rounded-xl cursor-pointer transition-colors ${drawType === 'algorithmic' ? 'border-green-500 bg-green-500/10' : 'border-gray-700 bg-[#121E3B]'}`}>
              <input type="radio" className="hidden" checked={drawType === 'algorithmic'} onChange={() => setDrawType('algorithmic')} />
              <div className="font-bold text-white mb-1">Algorithmic Draw</div>
              <div className="text-sm text-gray-400">Weights the least frequent user scores to promote jackpot rollover.</div>
            </label>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => handleDraw(true)} 
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Run Simulation Preview'}
          </button>
          
          <button 
            onClick={() => handleDraw(false)} 
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'OFFICIALLY PUBLISH DRAW'}
          </button>
        </div>

        {simulationResult && (
          <div className="mt-8 p-6 bg-[#121E3B] rounded-xl border border-blue-500/30">
            <h3 className="text-blue-400 font-bold mb-4 uppercase tracking-wider text-sm">Simulation Results (NOT SAVED)</h3>
            <p className="text-gray-300 mb-2">Draw Type: <span className="font-bold text-white">{simulationResult.type}</span></p>
            <div className="flex gap-3 mt-4">
              {simulationResult.drawnNumbers.map((num: number, i: number) => (
                <div key={i} className="w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 text-black font-bold text-xl rounded-full flex items-center justify-center shadow-lg">
                  {num}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
