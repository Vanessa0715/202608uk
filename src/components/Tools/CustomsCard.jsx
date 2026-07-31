import { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db, authReady } from '../../firebase'

// 抵英第一晚住宿直接即時讀 Firebase itinerary/day2（8/3）的「住宿」項目，
// 跟行程頁、工具頁住宿總覽共用同一份資料，換飯店不會再漏改這張海關卡。
function useFirstNightHotel() {
  const [name, setName] = useState(null)
  useEffect(() => {
    let cancelled = false
    let unsub = () => {}
    authReady.then(() => {
      if (cancelled) return
      const r = ref(db, 'itinerary/day2')
      unsub = onValue(r, (snap) => {
        const data = snap.val()
        const stay = data && Object.values(data).find(v => v.tag === '住宿')
        setName(stay ? stay.title.replace(/^入住[:：]\s*/, '') : null)
      }, () => setName(null))
    })
    return () => { cancelled = true; unsub() }
  }, [])
  return name
}

function Section({ label, en, zh }) {
  return (
    <div className="border-t border-gray-100 pt-4 first:border-0 first:pt-0">
      <div className="text-[0.62rem] tracking-[0.15em] uppercase text-gray-400 font-bold mb-1.5">{label}</div>
      <div className="text-xl font-bold text-black leading-snug">{en}</div>
      <div className="text-sm text-gray-500 mt-1">{zh}</div>
    </div>
  )
}

export default function CustomsCard({ onClose }) {
  const firstNightHotel = useFirstNightHotel()

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-fade-in">
      <div className="flex justify-between items-center px-5 py-4 border-b border-gray-200 shrink-0">
        <span className="text-xs tracking-[0.2em] uppercase text-gray-400 font-bold">Border Control · 過海關說明</span>
        <button
          onClick={onClose}
          className="text-3xl font-light text-gray-400 hover:text-black transition-colors leading-none"
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <div className="text-center space-y-1 pb-2">
          <div className="text-4xl">🇬🇧</div>
          <h1 className="font-serif font-bold text-2xl text-black">Tourist Visit</h1>
          <p className="text-sm text-gray-500">觀光入境・跟團旅遊</p>
        </div>

        <Section
          label="Purpose of Visit ・ 入境目的"
          en="Tourism — organised package tour"
          zh="觀光旅遊（跟團行程）"
        />
        <Section
          label="Length of Stay ・ 停留期間"
          en="3–11 August 2026 (8 nights), then departing the UK"
          zh="2026/08/03–08/11（8晚），期滿即出境"
        />
        <Section
          label="Travelling With ・ 同行家人"
          en="Travelling together with family — mother & daughter, same tour group"
          zh="與家人（母女）同行，同一團"
        />
        <Section
          label="Tour Operator ・ 旅行社"
          en="Booked through a licensed Taiwan travel agency — ColaTour, tour code ELB080309CI6"
          zh="台灣可樂旅遊安排，團號 ELB080309CI6"
        />
        <Section
          label="Places Visiting ・ 主要行程景點"
          en="London · Cambridge · Lake District · Liverpool · Chester · Stratford-upon-Avon · Oxford · Bath · Stonehenge"
          zh="倫敦・劍橋・湖區・利物浦・契斯特・史特拉福・牛津・巴斯・巨石陣"
        />
        <Section
          label="Accommodation ・ 住宿"
          en={`First night: ${firstNightHotel || 'hotel confirmed'}. A hotel is booked for every night of the trip.`}
          zh={`第一晚：${firstNightHotel || '（載入中）'}，全程皆已訂房`}
        />
        <Section
          label="Return Flight ・ 回程機票"
          en="Confirmed return flight — China Airlines CI082, departing London Heathrow 10 Aug 2026 21:10, arriving Taipei 11 Aug 18:05"
          zh="回程機票：中華航空 CI082，08/10 21:10 倫敦希斯洛起飛 → 08/11 18:05 抵台"
        />

        <p className="text-[0.65rem] text-gray-400 text-center pt-2 pb-4">
          此卡僅供參考，仍請依海關官員實際提問回答。
        </p>
      </div>
    </div>
  )
}
