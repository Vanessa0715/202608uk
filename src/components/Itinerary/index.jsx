import { useState, useEffect } from 'react'
import { BedDouble } from 'lucide-react'
import { ref, onValue, push, set, remove } from 'firebase/database'
import { db, authReady } from '../../firebase'
import { parseArticles } from '../../utils/articles'

// 「回宿」導航目的地：優先用住宿項目的地址，其次從 mapUrl 的 query 參數還原，最後才退回標題
function stayDestination(stay) {
  if (stay.address) return stay.address
  if (stay.mapUrl) {
    try {
      const q = new URL(stay.mapUrl).searchParams.get('query')
      if (q) return q
    } catch { /* mapUrl 不是合法網址就略過 */ }
  }
  return stay.title.replace(/^入住[:：]\s*/, '')
}

// 每天的「今晚住宿」直接即時讀 Firebase itinerary/day{n} 裡 tag 為「住宿」的項目，
// 不再另外硬編一份飯店清單，行程頁改了住宿，這裡跟工具頁都會自動跟著變。
function useTonightHotel(dayIndex) {
  const [hotel, setHotel] = useState(null)
  useEffect(() => {
    let cancelled = false
    let unsub = () => {}
    authReady.then(() => {
      if (cancelled) return
      const r = ref(db, `itinerary/day${dayIndex + 1}`)
      unsub = onValue(r, (snap) => {
        const data = snap.val()
        const stay = data && Object.values(data).find(v => v.tag === '住宿')
        setHotel(stay ? { name: stay.title.replace(/^入住[:：]\s*/, ''), destination: stayDestination(stay) } : null)
      }, () => setHotel(null))
    })
    return () => { cancelled = true; unsub() }
  }, [dayIndex])
  return hotel
}

// 英國當地時間，每 30 秒更新一次
function useNowLondon() {
  const getLondon = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/London' }))
  const [now, setNow] = useState(getLondon)
  useEffect(() => {
    const t = setInterval(() => setNow(getLondon()), 30000)
    return () => clearInterval(t)
  }, [])
  return now
}

// 開啟 App 當下若正處於 8/2～8/11 行程期間，預設帶到英國當地日期對應的那一天；期間外預設回到第一天
function getDefaultDay() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/London' }))
  if (now.getFullYear() === 2026 && now.getMonth() === 7) {
    const d = now.getDate()
    if (d >= 2 && d <= 11) return d - 2
  }
  return 0
}

const DAY_DATA = [
  { week: 'SUN', date: '08/02', subtitle: '提前入住・機場周邊', desc: 'Vanessa 與燕子提前一晚入住，隔天搭飯店免費送機接駁',
    image: `${import.meta.env.BASE_URL}images/day0.jpg`,
    lat: 25.0797, lon: 121.2342, dayLabel: '提前住宿', badge: 'PRE-NIGHT' },
  { week: 'MON', date: '08/03', subtitle: '倫敦抵達', desc: '飛越半個地球，降落不列顛',
    image: `${import.meta.env.BASE_URL}images/day1.jpg`,
    lat: 51.47, lon: -0.4543, dayLabel: '第一天', badge: 'DAY 1' },
  { week: 'TUE', date: '08/04', subtitle: '劍橋大學城', desc: '康河畔的學術詩篇',
    image: `${import.meta.env.BASE_URL}images/day2.jpg`,
    lat: 52.2053, lon: 0.1218, dayLabel: '第二天', badge: 'DAY 2' },
  { week: 'WED', date: '08/05', subtitle: '湖區・利物浦', desc: '彼得兔的湖光與披頭四的搖滾',
    image: `${import.meta.env.BASE_URL}images/day3.jpg`,
    lat: 54.3701, lon: -2.9078, dayLabel: '第三天', badge: 'DAY 3' },
  { week: 'THU', date: '08/06', subtitle: '契斯特・莎翁故鄉', desc: '都鐸木構屋與文豪足跡',
    image: `${import.meta.env.BASE_URL}images/day4.jpg`,
    lat: 52.1917, lon: -1.7083, dayLabel: '第四天', badge: 'DAY 4' },
  { week: 'FRI', date: '08/07', subtitle: '水上柏頓・牛津', desc: '英格蘭鄉間的蜂蜜色小鎮',
    image: `${import.meta.env.BASE_URL}images/day5.jpg`,
    lat: 51.752, lon: -1.2577, dayLabel: '第五天', badge: 'DAY 5' },
  { week: 'SAT', date: '08/08', subtitle: '巴斯・巨石陣', desc: '羅馬浴場與史前之謎',
    image: `${import.meta.env.BASE_URL}images/day6.jpg`,
    lat: 51.3811, lon: -2.359, dayLabel: '第六天', badge: 'DAY 6' },
  { week: 'SUN', date: '08/09', subtitle: '倫敦市區', desc: '國會、西敏寺與泰晤士河',
    image: `${import.meta.env.BASE_URL}images/day7.jpg`,
    lat: 51.5074, lon: -0.1278, dayLabel: '第七天', badge: 'DAY 7' },
  { week: 'MON', date: '08/10', subtitle: '倫敦眼・薰衣草田', desc: '摩天輪上的告別倫敦',
    image: `${import.meta.env.BASE_URL}images/day8.jpg`,
    lat: 51.5074, lon: -0.1278, dayLabel: '第八天', badge: 'DAY 8' },
  { week: 'TUE', date: '08/11', subtitle: '返抵國門', desc: '帶著滿滿回憶回家',
    image: `${import.meta.env.BASE_URL}images/day9.jpg`,
    lat: 25.0797, lon: 121.2342, dayLabel: '第九天', badge: 'DAY 9' },
]

const WEEK_CN = { SUN: '日', MON: '一', TUE: '二', WED: '三', THU: '四', FRI: '五', SAT: '六' }

const TAGS = ['景點', '交通', '停車', '早餐', '午餐', '晚餐', '點心', '備案', '票券', '住宿']

const getTagStyle = (tag) => {
  const map = {
    景點:     'text-[#7E9384] border-[#7E9384]/40 bg-[#7E9384]/5',
    交通:     'text-[#8C99A3] border-[#8C99A3]/40 bg-[#8C99A3]/5',
    停車:     'text-[#96896F] border-[#96896F]/40 bg-[#96896F]/5',
    早餐:     'text-[#B08A8B] border-[#B08A8B]/40 bg-[#B08A8B]/5',
    午餐:     'text-[#B08A8B] border-[#B08A8B]/40 bg-[#B08A8B]/5',
    晚餐:     'text-[#B08A8B] border-[#B08A8B]/40 bg-[#B08A8B]/5',
    點心:     'text-[#B08A8B] border-[#B08A8B]/40 bg-[#B08A8B]/5',
    住宿:     'text-[#A2503F] border-[#A2503F]/40 bg-[#A2503F]/5',
    票券:     'text-[#8A819C] border-[#8A819C]/40 bg-[#8A819C]/5',
    備案:     'text-[#999] border-[#999]/40 bg-[#999]/5',
  }
  return map[tag] || 'text-gray-400 border-gray-200 bg-gray-50'
}

function getWeatherEmoji(code) {
  if (code === 0) return '☀️'
  if (code === 1) return '🌤️'
  if (code === 2) return '⛅'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌦️'
  if (code <= 67) return '🌧️'
  if (code <= 77) return '🌨️'
  if (code <= 82) return '🌧️'
  return '⛈️'
}

function getOutfit(temp) {
  if (temp >= 28) return { icon: '👕', text: '炎熱，短袖輕便出行，做好防曬補水' }
  if (temp >= 24) return { icon: '🧢', text: '微熱舒適，短袖為主，薄外套備用即可' }
  if (temp >= 20) return { icon: '🧥', text: '微涼舒適，建議穿著短袖或薄長袖，搭配輕薄小外套即可' }
  if (temp >= 15) return { icon: '🧥', text: '偏涼，長袖加外套，注意早晚溫差' }
  if (temp >= 10) return { icon: '🧤', text: '頗冷，外套必備，可備毛衣或厚外套' }
  return { icon: '🧣', text: '寒冷！需要厚外套或羽絨衣，別忘圍巾手套' }
}

function useWeather(lat, lon) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setData(null)
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&hourly=temperature_2m,weathercode&current_weather=true` +
      `&timezone=Europe%2FLondon&forecast_days=2`
    )
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [lat, lon])

  return { data, loading }
}

function WeatherWidget({ lat, lon }) {
  const { data, loading } = useWeather(lat, lon)
  const [open, setOpen] = useState(false)

  if (loading) {
    return (
      <div className="mx-5 md:mx-0 mb-4 h-20 bg-[#F2F4F6] rounded-xl animate-pulse" />
    )
  }
  if (!data?.hourly || !data?.current_weather) return null

  // current_weather.time may include minutes ("2026-08-03T18:15"); hourly array is whole-hour only
  const currentHourStr = data.current_weather.time.slice(0, 13) + ':00'
  const startIdx = data.hourly.time.indexOf(currentHourStr)
  if (startIdx < 0) return null

  const slots = Array.from({ length: 5 }, (_, i) => {
    const idx = startIdx + i
    if (idx >= data.hourly.time.length) return null
    const hourStr = data.hourly.time[idx].split('T')[1].slice(0, 5)
    return {
      label: i === 0 ? '現在' : hourStr,
      emoji: getWeatherEmoji(data.hourly.weathercode[idx]),
      temp: Math.round(data.hourly.temperature_2m[idx]),
    }
  }).filter(Boolean)

  const currentTemp = slots[0]?.temp ?? Math.round(data.current_weather.temperature)
  const outfit = getOutfit(currentTemp)

  return (
    <div className="mx-5 md:mx-0 mb-4">
      {/* Hourly strip — always visible, tap to toggle detail */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex justify-between items-center px-4 py-3 bg-[#F2F4F6] rounded-xl border border-[#D9DBDC] active:opacity-80 transition-opacity"
      >
        {slots.map((s, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span className={`text-[0.58rem] tracking-wider ${i === 0 ? 'text-[#4E6478] font-bold' : 'text-[#9AA1AA]'}`}>
              {s.label}
            </span>
            <span className="text-xl leading-none">{s.emoji}</span>
            <span className={`text-sm font-bold leading-none ${i === 0 ? 'text-[#3D434A]' : 'text-[#6E747B]'}`}>
              {s.temp}°
            </span>
          </div>
        ))}
        <span className="text-[#C5BAA8] text-xs ml-1">{open ? '▲' : '▼'}</span>
      </button>

      {/* Expandable outfit guide */}
      {open && (
        <div className="mt-1.5 flex items-start gap-3 bg-[#F2F4F6] border border-[#D9DBDC] rounded-xl px-4 py-3 animate-fade-in">
          <span className="text-2xl mt-0.5 shrink-0">{outfit.icon}</span>
          <div>
            <p className="text-[0.52rem] text-[#9AA1AA] tracking-[0.2em] uppercase font-bold mb-1">Outfit Guide</p>
            <p className="text-[0.82rem] text-[#6E747B] leading-relaxed">{outfit.text}</p>
          </div>
        </div>
      )}
    </div>
  )
}

const EMPTY_FORM = {
  time: '12:00', title: '', tag: '景點', notes: '',
  mapUrl: '', address: '', phone: '', website: '', reservationNo: '', details: '',
  articles: '', image: '',
}

function useItems(day) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setItems([])
    let cancelled = false
    let unsub = () => {}
    authReady.then(() => {
      if (cancelled) return
      const r = ref(db, `itinerary/day${day}`)
      unsub = onValue(r, (snap) => {
        const data = snap.val()
        setItems(
          data
            ? Object.entries(data)
                .map(([id, val]) => ({ id, ...val }))
                .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
            : []
        )
        setLoading(false)
      }, () => setLoading(false))
    })
    return () => {
      cancelled = true
      unsub()
    }
  }, [day])

  return {
    items, loading,
    add:    (item) => push(ref(db, `itinerary/day${day}`), item),
    update: (id, item) => set(ref(db, `itinerary/day${day}/${id}`), item),
    del:    (id) => remove(ref(db, `itinerary/day${day}/${id}`)),
  }
}

function itemToForm(item) {
  return {
    time: item.time || '', title: item.title || '', tag: item.tag || '景點',
    notes: item.notes || '', mapUrl: item.mapUrl || '', address: item.address || '',
    phone: item.phone || '', website: item.website || '',
    reservationNo: item.reservationNo || '', details: item.details || '',
    articles: item.articles || '', image: item.image || '',
  }
}

export default function Itinerary() {
  const [activeDay, setActiveDay] = useState(getDefaultDay)
  const { items, loading, add, update, del } = useItems(activeDay + 1)

  const [viewItem, setViewItem]   = useState(null)  // null = modal closed
  const [editMode, setEditMode]   = useState(false)  // true = edit form visible
  const [isNew, setIsNew]         = useState(false)
  const [form, setForm]           = useState(EMPTY_FORM)

  const day = DAY_DATA[activeDay]

  const openView  = (item) => { setViewItem(item); setEditMode(false); setIsNew(false) }
  const startEdit = ()     => { setForm(itemToForm(viewItem)); setEditMode(true) }
  const openNew   = ()     => { setViewItem({}); setForm(EMPTY_FORM); setEditMode(true); setIsNew(true) }
  const closeModal = ()    => { setViewItem(null); setEditMode(false); setIsNew(false) }

  const handleSave = async () => {
    if (!form.title.trim()) return
    if (isNew) { await add(form) } else { await update(viewItem.id, form) }
    closeModal()
  }

  const handleDelete = async () => {
    if (!window.confirm('確定要刪除這個行程嗎？')) return
    await del(viewItem.id)
    closeModal()
  }

  const articleLinks = viewItem ? parseArticles(viewItem.articles) : []
  const hasNav = viewItem && !editMode && viewItem.id && (viewItem.mapUrl || viewItem.website || articleLinks.length > 0)

  // 浮動卡跟著英國當地時間走：檢視的分頁是「今天」時，顯示當前／下一筆行程
  const nowLondon = useNowLondon()
  const hhmm = `${String(nowLondon.getHours()).padStart(2, '0')}:${String(nowLondon.getMinutes()).padStart(2, '0')}`
  const isToday =
    nowLondon.getFullYear() === 2026 && nowLondon.getMonth() === 7 && nowLondon.getDate() === activeDay + 2
  let curIdx = 0
  if (isToday && items.length > 0) {
    const passed = items.filter(it => (it.time || '00:00') <= hhmm).length
    curIdx = Math.max(0, passed - 1)
  }
  const curItem = items[curIdx]
  const nextItem = items[curIdx + 1]

  // 「今晚住宿」：行程期間以英國當地日期為準（清晨 6 點前算前一晚），期間外看目前檢視的天
  let hotelIdx = activeDay
  if (nowLondon.getFullYear() === 2026 && nowLondon.getMonth() === 7) {
    const d = nowLondon.getDate() - (nowLondon.getHours() < 6 ? 1 : 0)
    if (d >= 2 && d <= 11) hotelIdx = d - 2
  }
  const hotel = useTonightHotel(hotelIdx)

  return (
    <div>
      {/* Day selector */}
      <div className="sticky top-[94px] md:top-[72px] z-20 bg-cream border-b border-[#D9DBDC]">
        <div className="flex gap-1.5 md:gap-2 md:justify-center px-4 md:px-6 py-3 overflow-x-auto no-scrollbar">
          {DAY_DATA.map((d, i) => (
            <button
              key={i}
              onClick={() => setActiveDay(i)}
              className={`flex flex-col items-center w-11 shrink-0 rounded-xl py-1.5 transition-all active:scale-95 ${
                activeDay === i
                  ? 'bg-sage text-oat shadow-[0_4px_10px_-4px_rgba(78,100,120,0.55)]'
                  : 'text-[#9098A0]'
              }`}
            >
              <span className="text-[0.6rem] tracking-wider leading-tight">
                {d.date.split('/')[1].replace(/^0/, '')}
              </span>
              <span className={`text-sm leading-tight ${activeDay === i ? 'font-bold' : 'font-medium'}`}>
                {WEEK_CN[d.week]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Desktop: two-column layout (hero + weather | timeline) */}
      <div className="md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10 md:px-8 md:pt-6 md:items-start">
      <div className="md:sticky md:top-[150px]">
      {/* Hero image */}
      <div className="px-5 md:px-0 py-4 md:pt-0 flex gap-4 items-stretch h-52 md:h-80">
        <div className="flex items-center justify-center w-6 shrink-0">
          <span
            className="font-serif text-[1.1rem] font-bold tracking-widest text-[#3D434A]"
            style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}
          >
            {day.dayLabel}
          </span>
        </div>
        <div className="relative flex-1 rounded-xl overflow-hidden shadow-sm bg-[#D9DBDC]">
          <img
            src={day.image}
            alt={day.subtitle}
            className="absolute inset-0 w-full h-full object-cover"
            onError={e => { e.target.style.display = 'none' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="border border-white/60 px-1.5 py-0.5 text-[0.52rem] tracking-widest bg-black/20">
                {day.badge}
              </span>
              <span className="text-[0.58rem] tracking-widest opacity-90">📍 {day.subtitle}</span>
            </div>
            <h2 className="font-serif text-[1.2rem] font-bold tracking-widest leading-snug">{day.desc}</h2>
          </div>
        </div>
      </div>

      {/* Weather widget */}
      <WeatherWidget lat={day.lat} lon={day.lon} />
      </div>

      {/* Timeline */}
      <div className="px-5 md:px-0 pb-44 md:pb-32">
        {loading ? (
          <div className="text-center text-gray-300 py-16 text-sm tracking-widest">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-center text-gray-300 py-16">
            <div className="text-4xl mb-3">☂️</div>
            <p className="text-sm tracking-widest">這天還沒有行程</p>
          </div>
        ) : (
          <div className="pt-4">
            {items.map((item, i) => (
              <div
                key={item.id}
                className="flex relative mb-10 cursor-pointer group"
                onClick={() => openView(item)}
              >
                <div className="w-16 text-right pr-4 pt-1 shrink-0">
                  <span className="text-[1.05rem] font-bold tracking-wider text-[#3D434A]">
                    {item.time || '--:--'}
                  </span>
                </div>
                <div className="relative w-4 flex justify-center shrink-0">
                  {i < items.length - 1 && (
                    <div className="absolute top-3 bottom-[-40px] w-0 border-l-2 border-dotted border-[#A7B2BE]" />
                  )}
                  <div className="w-[7px] h-[7px] rounded-full bg-sage mt-[9px] z-10 border-2 border-[#E3E7EB] shadow-[0_0_0_1.5px_#C7CDD3] group-hover:scale-125 transition-transform" />
                </div>
                <div className="flex-1 pl-4 pb-2">
                  <h4 className="font-serif text-[1.15rem] font-bold text-[#3D434A] leading-tight mb-2 tracking-wide">
                    {item.title}
                  </h4>
                  {item.tag && (
                    <span className={`text-[0.58rem] tracking-[0.18em] px-1.5 py-[1px] rounded-[3px] border ${getTagStyle(item.tag)}`}>
                      {item.tag.toUpperCase()}
                    </span>
                  )}
                  {item.notes && (
                    <p className="text-[0.82rem] text-[#6E747B] mt-2 whitespace-pre-line">{item.notes}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={openNew}
          className="w-full py-3 border border-dashed border-[#C2C6CB] text-[#9AA1AA] rounded-xl text-sm tracking-widest flex items-center justify-center gap-2 hover:bg-[#F2F4F6] transition-colors mt-2"
        >
          + 新增行程
        </button>
      </div>
      </div>

      {/* Floating bottom card */}
      {!loading && items.length > 0 && (
        <div className="fixed bottom-[84px] md:bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-2xl px-4 z-20 pointer-events-none">
          <div className="bg-oat/95 backdrop-blur-md border border-[#D6D0C4] rounded-xl shadow-[0_10px_26px_-10px_rgba(60,50,30,0.4)] p-3 flex items-stretch pointer-events-auto">
            {/* 回宿：一鍵導航到今晚住宿 */}
            {hotel ? (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hotel.destination)}`}
                target="_blank"
                rel="noreferrer"
                title={`導航到 ${hotel.name}`}
                className="flex flex-col items-center justify-center px-3 border-r border-[#D9DBDC] shrink-0 active:opacity-70 transition-opacity"
              >
                <BedDouble size={19} strokeWidth={1.8} className="text-sage mb-1" />
                <span className="text-[0.5rem] text-sage font-bold tracking-widest leading-none mt-0.5">回宿</span>
              </a>
            ) : (
              <div className="flex flex-col items-center justify-center px-3 border-r border-[#D9DBDC] shrink-0">
                <BedDouble size={19} strokeWidth={1.8} className="text-[#C2C6CB] mb-1" />
                <span className="text-[0.5rem] text-[#C2C6CB] font-bold tracking-widest leading-none mt-0.5">回程</span>
              </div>
            )}
            {/* Current event（今天時跟著英國當地時間走） */}
            <div
              className="flex-1 px-4 flex flex-col justify-center min-w-0 cursor-pointer active:opacity-70 transition-opacity"
              onClick={() => openView(curItem)}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="font-serif text-xl font-bold text-[#3D434A] leading-none">{curItem.time || '--:--'}</span>
                <span className="text-[0.5rem] border border-[#C2C6CB] text-latte px-1.5 py-0.5 rounded tracking-widest shrink-0">
                  {isToday ? `現在 UK ${hhmm}` : '行程預覽'}
                </span>
              </div>
              <p className="font-serif font-bold text-[#3D434A] text-[0.88rem] truncate mb-0.5">{curItem.title}</p>
              {nextItem && (
                <p className="text-[0.62rem] text-gray-500 truncate flex items-center gap-1">
                  <span className="text-gray-400">→</span> {nextItem.title}
                </p>
              )}
            </div>
            {/* Next time */}
            {nextItem && (
              <div
                className="flex flex-col items-center justify-center px-3 border-l border-[#D9DBDC] shrink-0 min-w-[64px] cursor-pointer active:opacity-70 transition-opacity"
                onClick={() => openView(nextItem)}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6E747B" strokeWidth="2" className="mb-1">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="font-serif font-bold text-[#3D434A] text-base leading-none">{nextItem.time || '--:--'}</span>
                <span className="text-[0.5rem] text-gray-500 tracking-widest mt-1">下個時間</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal overlay */}
      {viewItem && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in"
          onClick={closeModal}
        >
          <div
            className="bg-oat w-full max-w-md md:max-w-lg rounded-t-2xl md:rounded-2xl overflow-hidden flex flex-col animate-slide-up shadow-2xl relative"
            style={{ maxHeight: '88vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100/80 bg-white/50 shrink-0">
              {editMode ? (
                <h3 className="font-serif font-bold text-lg tracking-widest text-[#3D434A]">
                  {isNew ? '新增行程' : '編輯行程'}
                </h3>
              ) : (
                <div className="flex items-center gap-3">
                  {viewItem.tag && (
                    <span className={`border px-2 py-0.5 text-[0.6rem] uppercase tracking-widest ${getTagStyle(viewItem.tag)}`}>
                      {viewItem.tag}
                    </span>
                  )}
                  {viewItem.time && (
                    <span className="text-sm text-gray-500 font-mono tracking-wider">🕒 {viewItem.time}</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-4">
                {!editMode && viewItem.id && (
                  <>
                    <button onClick={startEdit} className="text-xl text-gray-400 hover:text-[#3D434A] transition-colors" title="編輯">✏️</button>
                    <button onClick={handleDelete} className="text-xl text-gray-400 hover:text-[#B08A8B] transition-colors" title="刪除">🗑️</button>
                  </>
                )}
                <button onClick={closeModal} className="text-2xl font-light text-gray-400 hover:text-[#3D434A] transition-colors leading-none">×</button>
              </div>
            </div>

            {/* View mode */}
            {!editMode && viewItem.id && (
              <div
                className="flex-1 overflow-y-auto hide-scrollbar px-6 py-8"
                style={{
                  paddingBottom: hasNav
                    ? `${((viewItem.mapUrl ? 1 : 0) + (viewItem.website ? 1 : 0) + articleLinks.length) * 3.6 + 3}rem`
                    : '2.5rem',
                }}
              >
                {viewItem.image && (
                  <img
                    src={viewItem.image}
                    alt={viewItem.title}
                    className="-mx-6 -mt-8 mb-6 w-[calc(100%+3rem)] h-44 md:h-52 object-cover"
                    onError={e => { e.target.style.display = 'none' }}
                  />
                )}
                <h2 className="font-serif text-[1.6rem] font-bold text-[#3D434A] mb-3 leading-snug">
                  {viewItem.title}
                </h2>

                {viewItem.address && (
                  <p className="text-[0.8rem] text-gray-500 mb-6 flex items-start gap-1.5">
                    <span className="text-xs opacity-60 mt-0.5">📍</span>
                    {viewItem.address}
                  </p>
                )}

                {viewItem.reservationNo && (
                  <div className="mb-8 bg-[#F2F4F6] border border-[#D9DBDC] p-5 rounded-xl shadow-sm relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C2C6CB]" />
                    <p className="text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase font-bold mb-2">Reservation</p>
                    <p className="font-serif font-bold text-lg text-[#3D434A]">{viewItem.title}</p>
                    <div className="border-t border-dashed border-[#D9DBDC] pt-4 mt-4 relative pb-2">
                      <p className="text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">Confirmation No.</p>
                      <p className="font-mono text-xl font-bold text-[#3D434A] tracking-widest">{viewItem.reservationNo}</p>
                      <div className="stamp-tag">訂單代號</div>
                    </div>
                  </div>
                )}

                {viewItem.tag === '住宿' && (
                  <div className="mb-8 bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
                    <p className="text-[0.58rem] text-[#A2503F] tracking-[0.2em] uppercase font-bold mb-3">住宿憑證（Vouchers）</p>
                    <p className="text-[0.78rem] text-gray-400 text-center py-3 italic">尚未上傳憑證</p>
                    <button
                      onClick={() => alert('PDF 上傳功能即將推出，請先將訂房確認信儲存於手機相簿 🙏')}
                      className="w-full mt-1 py-2.5 border border-dashed border-[#C2C6CB] text-[#9AA1AA] rounded-xl text-[0.75rem] tracking-widest hover:bg-[#F2F4F6] transition-colors"
                    >
                      ＋ 上傳 PDF
                    </button>
                  </div>
                )}

                {(viewItem.phone || viewItem.notes || viewItem.details) && (
                  <div className="flex items-center gap-2 mb-5">
                    <span className="text-[#9AA1AA] text-xs">ⓘ</span>
                    <span className="text-[0.6rem] text-[#9AA1AA] tracking-[0.2em] uppercase font-bold">關於此處（About）</span>
                    <div className="flex-1 h-[1px] bg-gray-100" />
                  </div>
                )}

                {viewItem.phone && (
                  <div className="mb-6 bg-white border border-gray-100 p-4 rounded-xl shadow-sm flex items-center gap-4">
                    <span className="text-[#9AA1AA] text-xl">📞</span>
                    <div>
                      <p className="text-[0.55rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-0.5 font-bold">Phone / GPS</p>
                      <p className="font-mono font-bold text-lg text-[#3D434A] tracking-wider">{viewItem.phone}</p>
                    </div>
                  </div>
                )}

                {viewItem.notes && (
                  <p className="text-[0.9rem] text-[#6E747B] leading-relaxed mb-6 whitespace-pre-line">{viewItem.notes}</p>
                )}

                {viewItem.details && (
                  <div className="relative pl-5 space-y-4">
                    <div className="absolute left-0 top-1 bottom-1 w-[1px] bg-gray-200" />
                    {viewItem.details.split('\n').filter(l => l.trim()).map((line, idx) => (
                      <div key={idx} className="relative text-[0.85rem] text-gray-600 leading-relaxed">
                        <div className="absolute left-[-21px] top-2 w-2 h-2 rounded-full bg-[#C2C6CB]" />
                        {line}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Edit form */}
            {editMode && (
              <div className="flex-1 overflow-y-auto hide-scrollbar px-6 py-6 space-y-5">
                <div className="flex gap-4">
                  <div className="w-1/3">
                    <label className="block text-[0.58rem] text-[#4E6478] tracking-[0.2em] uppercase mb-1 font-bold">時間</label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                      className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] font-mono bg-transparent text-lg transition-colors"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[0.58rem] text-[#4E6478] tracking-[0.2em] uppercase mb-1 font-bold">標籤</label>
                    <select
                      value={form.tag}
                      onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                      className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] bg-transparent text-base transition-colors"
                    >
                      {TAGS.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#4E6478] tracking-[0.2em] uppercase mb-1 font-bold">標題 *</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="例：午餐：英式炸魚薯條"
                    autoFocus
                    className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] font-serif bg-transparent text-base transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#4E6478] tracking-[0.2em] uppercase mb-1 font-bold">列表簡介（可換行）</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="顯示在時間軸上的說明"
                    className="w-full border border-gray-300 p-3 rounded-md outline-none focus:border-[#4E6478] bg-transparent text-sm resize-none transition-colors"
                  />
                </div>

                <div className="border-t border-dashed border-gray-200" />

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">地址</label>
                  <input
                    value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    placeholder="導航用地址"
                    className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] bg-transparent text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">Google Maps 連結</label>
                  <input
                    value={form.mapUrl}
                    onChange={e => setForm(f => ({ ...f, mapUrl: e.target.value }))}
                    placeholder="https://maps.app.goo.gl/..."
                    className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] bg-transparent text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">圖片網址（選填）</label>
                  <input
                    value={form.image}
                    onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                    placeholder="貼景點照片網址，顯示在彈窗上方"
                    className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] bg-transparent text-sm transition-colors"
                  />
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">電話</label>
                    <input
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+44..."
                      className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] font-mono bg-transparent text-sm transition-colors"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">預約代號</label>
                    <input
                      value={form.reservationNo}
                      onChange={e => setForm(f => ({ ...f, reservationNo: e.target.value }))}
                      placeholder="無可留空"
                      className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] font-mono bg-transparent text-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">官方網站</label>
                  <input
                    value={form.website}
                    onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                    placeholder="https://..."
                    className="w-full border-b border-gray-300 p-2 outline-none focus:border-[#4E6478] bg-transparent text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">參考文章（一行一篇：標題 | 網址）</label>
                  <textarea
                    rows={3}
                    value={form.articles}
                    onChange={e => setForm(f => ({ ...f, articles: e.target.value }))}
                    placeholder={'英國自駕注意事項 | https://...\n只貼網址也可以'}
                    className="w-full border border-gray-300 p-3 rounded-md outline-none focus:border-[#4E6478] bg-transparent text-sm resize-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.58rem] text-[#9AA1AA] tracking-[0.2em] uppercase mb-1 font-bold">詳細內文（換行自動分段）</label>
                  <textarea
                    rows={4}
                    value={form.details}
                    onChange={e => setForm(f => ({ ...f, details: e.target.value }))}
                    placeholder="輸入詳細介紹或筆記..."
                    className="w-full border border-gray-300 p-3 rounded-md outline-none focus:border-[#4E6478] bg-transparent text-sm resize-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* View mode: map/website buttons */}
            {hasNav && (
              <div
                className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-oat via-oat/90 to-transparent flex flex-col gap-2.5"
                style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}
              >
                {viewItem.mapUrl && (
                  <a
                    href={viewItem.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full bg-[#4E6478] text-white py-3.5 rounded text-center text-sm tracking-widest font-bold shadow-md active:opacity-80 transition-opacity"
                  >
                    🧭 Google Maps 導航
                  </a>
                )}
                {viewItem.website && (
                  <a
                    href={viewItem.website}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full bg-[#A2503F] text-white py-3.5 rounded text-center text-sm tracking-widest font-bold shadow-md active:opacity-80 transition-opacity"
                  >
                    🌐 官方網站
                  </a>
                )}
                {articleLinks.map((a, i) => (
                  <a
                    key={i}
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full bg-white border border-[#A2503F] text-[#7C3B2E] py-3 rounded text-center text-sm font-bold shadow-sm active:opacity-80 transition-opacity truncate px-4"
                  >
                    📖 {a.title}
                  </a>
                ))}
              </div>
            )}

            {/* Edit mode: save/cancel */}
            {editMode && (
              <div
                className="p-4 bg-white border-t border-gray-100 flex gap-3 shrink-0"
                style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
              >
                <button
                  onClick={closeModal}
                  className="flex-1 py-3.5 bg-[#F2F4F6] text-gray-500 rounded-xl text-xs tracking-widest font-bold uppercase hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={!form.title.trim()}
                  className="flex-1 py-3.5 bg-[#4E6478] text-white rounded-xl text-xs tracking-widest font-bold uppercase disabled:opacity-40 shadow-md active:scale-[0.98] transition-transform"
                >
                  儲存
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
