import { useState, useEffect } from 'react'
import { ref, onValue } from 'firebase/database'
import { db, authReady } from '../../firebase'
import { DAY_INFO } from '../../utils/dayInfo'
import CustomsCard from './CustomsCard'

// 住宿總覽直接即時讀 Firebase itinerary/day{n} 裡 tag 為「住宿」的項目，
// 跟「行程」頁、浮動卡「回宿」按鈕共用同一份資料，改行程時這裡會自動跟著變。
function useAccommodationOverview() {
  const [stays, setStays] = useState(null) // null = 讀取中

  useEffect(() => {
    let cancelled = false
    let unsub = () => {}
    authReady.then(() => {
      if (cancelled) return
      const r = ref(db, 'itinerary')
      unsub = onValue(r, (snap) => {
        const data = snap.val() || {}
        const result = DAY_INFO.map((info, i) => {
          const dayItems = data[`day${i + 1}`]
          const stay = dayItems && Object.values(dayItems).find(v => v.tag === '住宿')
          return stay ? { ...info, name: stay.title.replace(/^入住[:：]\s*/, '') } : null
        }).filter(Boolean)
        setStays(result)
      }, () => setStays([]))
    })
    return () => { cancelled = true; unsub() }
  }, [])

  return stays
}

// 連續兩晚住同一家飯店時，合併成一行「08/08–09」顯示
function mergeConsecutiveStays(stays) {
  return stays.reduce((acc, cur) => {
    const prev = acc[acc.length - 1]
    if (prev && prev.name === cur.name) {
      prev.date = `${prev.date}–${cur.date.split('/')[1]}`
    } else {
      acc.push({ ...cur })
    }
    return acc
  }, [])
}

export default function Tools() {
  const [showCustomsCard, setShowCustomsCard] = useState(false)
  const accommodations = useAccommodationOverview()

  return (
    <>
    <div className="px-6 py-6 space-y-8 pb-32 font-sans md:px-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-12 md:gap-y-10 md:pb-24 md:items-start">

      {/* Travel Agency Official Page */}
      <section className="border-t border-[#D6D0C4] pt-6">
        <h3 className="text-sm font-bold text-[#7C8B99] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ 旅行社官方行程
        </h3>
        <div className="text-sm text-[#3D434A] space-y-3">
          <div>
            <div className="font-serif font-bold text-[#3D434A] text-base leading-snug">紫愛英國、早鳥省3000雙名校雙遊船、倫敦眼摩天輪、史前巨石彼得兔、披頭四主題飯店九日</div>
            <div className="text-[0.62rem] text-gray-400 mt-1">可樂旅遊 · Tour Code ELB080309CI6 · 2026/08/03–08/11</div>
          </div>
          <a
            href="https://tour.colatour.com.tw/itinerary?TourCode=ELB080309CI6&TourDate=2026/08/03"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center bg-[#7C8B99] text-oat font-bold tracking-widest text-xs rounded-xl py-3 shadow-[0_4px_10px_-4px_rgba(124,139,153,0.6)] active:scale-95 transition-transform"
          >
            查看可樂旅遊官方行程頁 →
          </a>
          <p className="text-[0.62rem] text-gray-400">唯讀參考，實際時間與內容以官網公布為準</p>
        </div>
      </section>

      {/* Flight Info */}
      <section className="border-t border-[#D6D0C4] pt-6">
        <h3 className="text-sm font-bold text-[#8A819C] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ Flight Info
        </h3>
        <div className="space-y-4 text-sm text-[#3D434A]">
          <div className="flex justify-between items-end border-b border-dashed border-[#D6D0C4] pb-3">
            <div>
              <div className="text-[0.62rem] text-gray-400 mb-0.5">去程 08/03 08:50 TPE → 16:30 LHR（直飛）</div>
              <div className="font-serif font-bold text-[#3D434A] text-base">中華航空 CI081</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-[#3D434A]">CI081</div>
              <div className="text-[0.62rem] text-gray-400 mt-0.5">直飛不經停，當晚抵達倫敦</div>
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <div className="text-[0.62rem] text-gray-400 mb-0.5">回程 08/10 21:10 LHR → 18:05 TPE（約 13.5 小時）</div>
              <div className="font-serif font-bold text-[#3D434A] text-base">中華航空 CI082</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-[#3D434A]">CI082</div>
              <div className="text-[0.62rem] text-gray-400 mt-0.5">08/11 抵達桃園</div>
            </div>
          </div>
          <p className="text-[0.68rem] text-gray-400 pt-1">※ 時間為班機表訂時刻，實際登機時間請以電子機票為準。</p>
        </div>
      </section>

      {/* Accommodation */}
      <section className="border-t border-[#D6D0C4] pt-6">
        <h3 className="text-sm font-bold text-[#A2503F] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ Accommodation
        </h3>
        <ul className="space-y-4 text-sm">
          {accommodations === null ? (
            <li className="h-16 bg-[#F2F4F6] rounded-xl animate-pulse" />
          ) : mergeConsecutiveStays(accommodations).map(({ date, city, name }) => (
            <li key={date} className="flex justify-between items-start border-b border-dashed border-gray-100 pb-3 last:border-0 last:pb-0">
              <div>
                <div className="text-[0.62rem] text-gray-400">{date} {city}</div>
                <div className="font-serif font-bold text-[#3D434A] mt-0.5">{name}</div>
              </div>
              <span className="text-[0.55rem] border border-[#A2503F]/50 text-[#A2503F] px-1.5 py-0.5 rounded-sm tracking-widest shrink-0 ml-2 mt-0.5">宿</span>
            </li>
          ))}
        </ul>
        <p className="text-[0.68rem] text-gray-400 mt-3">※ 飯店可能因客滿改為「同級」飯店，完整候補清單請見「行程」頁各日住宿卡片。</p>
      </section>

      {/* Border Control Info Card */}
      <section className="border-t border-[#D6D0C4] pt-6 md:col-span-2">
        <h3 className="text-sm font-bold text-latte tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ 過海關說明卡
        </h3>
        <div className="text-sm text-[#3D434A] space-y-4">
          <p className="text-[0.75rem] text-[#838B93] leading-relaxed">
            台灣護照目前無法走英國 eGates，入境需經人工櫃檯問話。這張卡以<span className="font-bold text-latte">英文為主、中文為輔</span>，把海關可能問到的入境目的、停留天數、住宿、回程證明整理好，不會英文也能直接遞給官員看。
          </p>
          <button
            onClick={() => setShowCustomsCard(true)}
            className="block w-full text-center bg-latte text-oat font-bold tracking-widest text-xs rounded-xl py-3 shadow-[0_4px_10px_-4px_rgba(162,80,63,0.6)] active:scale-95 transition-transform"
          >
            打開全螢幕展示 →
          </button>
        </div>
      </section>

      {/* Pre-trip: ETA */}
      <section className="border-t border-[#D6D0C4] pt-6 md:col-span-2">
        <h3 className="text-sm font-bold text-[#4E6478] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ 行前準備 · UK ETA 電子入境許可
        </h3>
        <div className="text-sm text-[#3D434A] space-y-4">
          <div className="bg-sage/10 border border-sage/30 rounded-xl px-4 py-3.5">
            <p className="text-[0.75rem] font-bold text-[#4E6478] mb-1">✓ Vanessa、燕子皆已核准</p>
            <p className="text-[0.7rem] text-[#6E747B] leading-relaxed">ETA 已綁定護照，有效期至 2028/07/22。入境時直接刷護照即可，不需出示核准信。</p>
          </div>
          <p className="text-[0.75rem] text-[#838B93] leading-relaxed">
            英國自 2025 年起要求台灣旅客申請 <span className="font-bold text-[#4E6478]">ETA（Electronic Travel Authorisation）</span>才能入境，<span className="font-bold text-[#4E6478]">每人都要各自申請</span>。
          </p>
          <a
            href="https://www.gov.uk/eta"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center bg-sage text-oat font-bold tracking-widest text-xs rounded-xl py-3 shadow-[0_4px_10px_-4px_rgba(78,100,120,0.6)] active:scale-95 transition-transform"
          >
            查詢 ETA 有效期 →
          </a>
        </div>
      </section>

      {/* Pre-trip: GHIC / 旅平險 */}
      <section className="border-t border-[#D6D0C4] pt-6 md:col-span-2">
        <h3 className="text-sm font-bold text-[#B09455] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ 行前準備 · GHIC／旅平險
        </h3>
        <div className="text-sm text-[#3D434A] space-y-4">
          <p className="text-[0.75rem] text-[#838B93] leading-relaxed">
            台灣旅客不適用英國 GHIC（僅英國／歐盟居民可申請），出國前務必<span className="font-bold text-[#B09455]">另外投保旅遊平安險與海外突發疾病醫療險</span>，並確認保額涵蓋歐洲緊急後送。
          </p>
          <ol className="space-y-3">
            {[
              { step: '1', text: '出發前確認保單涵蓋範圍：意外身故／海外突發疾病／緊急醫療後送' },
              { step: '2', text: '保單 PDF 與保險公司海外急難救助專線存進手機相簿與聯絡人' },
              { step: '3', text: '若隨身攜帶處方藥，建議準備英文診斷證明或藥品說明' },
            ].map(({ step, text }) => (
              <li key={step} className="flex items-start gap-3 border-b border-dashed border-[#D6D0C4] pb-3 last:border-0 last:pb-0">
                <span className="w-5 h-5 rounded-full bg-[#B09455]/15 text-[#B09455] text-[0.62rem] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {step}
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ol>
          <p className="text-[0.62rem] text-gray-400 text-center">投保與保單資訊請自行更新此區塊</p>
        </div>
      </section>

      {/* Emergency */}
      <section className="border-t border-[#D6D0C4] pt-6 md:col-span-2">
        <h3 className="text-sm font-bold text-[#A56A64] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ Emergency
        </h3>
        <ul className="space-y-3 text-sm">
          <li className="flex justify-between items-center py-2">
            <span className="text-[#A56A64]">英國緊急報案（警察／救護／消防）</span>
            <a href="tel:999" className="font-mono font-bold text-xl text-[#A56A64] tracking-widest">999</a>
          </li>
          <li className="flex justify-between items-center py-2 border-t border-[#E3D3D0]">
            <span className="text-[#A56A64]">非緊急警察報案</span>
            <a href="tel:101" className="font-mono font-bold text-xl text-[#A56A64] tracking-widest">101</a>
          </li>
          <li className="flex justify-between items-start py-3 border-t border-[#E3D3D0]">
            <div>
              <div className="text-[#A56A64] text-sm">駐英國台北代表處 緊急聯絡電話</div>
              <div className="text-[0.62rem] text-[#A56A64]/70">待補：出發前請至外交部領事事務局網站核對最新號碼</div>
            </div>
            <span className="font-mono font-bold text-base text-[#A56A64]/40">TBD</span>
          </li>
          <li className="flex justify-between items-start py-3 border-t border-[#E3D3D0]">
            <div>
              <div className="text-[#A56A64] text-sm">外交部旅外國人急難救助專線</div>
              <div className="text-[0.62rem] text-[#A56A64]/70">待補：請出發前至 boca.gov.tw 核對最新號碼並填入</div>
            </div>
            <span className="font-mono font-bold text-base text-[#A56A64]/40">TBD</span>
          </li>
        </ul>
      </section>

    </div>

    {showCustomsCard && <CustomsCard onClose={() => setShowCustomsCard(false)} />}
    </>
  )
}
