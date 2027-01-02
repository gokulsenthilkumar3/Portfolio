'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { LampGame } from '@/components/shared/LampGame'

// The coding questions are only loaded for people who ask for them.
const CodeRound = dynamic(() => import('@/components/shared/CodeRound').then((module) => module.CodeRound), { loading: () => <div className="city city--loading" /> })

export function CommitCity() {
  const [expert, setExpert] = useState(false)
  return (
    <div className="city-games">
      {expert ? <CodeRound /> : <LampGame />}
      <p className="city__switch">{expert ? 'Want the lamps back?' : 'Want something much harder?'} <button type="button" onClick={() => setExpert(!expert)}>{expert ? 'Play the lamp game' : 'Try the expert round'}</button></p>
    </div>
  )
}
