export default function Tools() {
  return (
    <div className="px-6 py-6 space-y-8 pb-32 font-sans md:px-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-12 md:gap-y-10 md:pb-24 md:items-start">

      {/* Flight Info */}
      <section className="border-t border-[#D6D0C4] pt-6">
        <h3 className="text-sm font-bold text-[#8A819C] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ Flight Info
        </h3>
        <div className="space-y-4 text-sm text-[#4A4A43]">
          <div className="flex justify-between items-end border-b border-dashed border-[#D6D0C4] pb-3">
            <div>
              <div className="text-[0.62rem] text-gray-400 mb-0.5">去程 08/03 TPE → LHR（直飛）</div>
              <div className="font-serif font-bold text-[#43473F] text-base">中華航空 · 航班待確認</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-[#43473F]">TBD</div>
              <div className="text-[0.62rem] text-gray-400 mt-0.5">直飛不經停，當晚抵達倫敦</div>
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <div className="text-[0.62rem] text-gray-400 mb-0.5">回程 08/10 LHR → TPE（約 13.5 小時）</div>
              <div className="font-serif font-bold text-[#43473F] text-base">中華航空 · 航班待確認</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-[#43473F]">TBD</div>
              <div className="text-[0.62rem] text-gray-400 mt-0.5">08/11 抵達桃園</div>
            </div>
          </div>
          <p className="text-[0.68rem] text-gray-400 pt-1">※ 旅行社尚未公布確切航班編號與時間，收到電子機票後請更新此區塊。</p>
        </div>
      </section>

      {/* Accommodation */}
      <section className="border-t border-[#D6D0C4] pt-6">
        <h3 className="text-sm font-bold text-[#AD8B76] tracking-[0.2em] uppercase mb-4 flex items-center gap-1.5">
          ✦ Accommodation
        </h3>
        <ul className="space-y-4 text-sm">
          {[
            { date: '08/03', city: '倫敦希斯洛', name: 'Hilton Heathrow Airport Terminal 5' },
            { date: '08/04', city: '利茲', name: 'Park Plaza Leeds' },
            { date: '08/05', city: '利物浦', name: 'Hotel Hard Days Night' },
            { date: '08/06', city: '史特拉福', name: 'Crowne Plaza Stratford upon Avon' },
            { date: '08/07', city: '牛津', name: 'Courtyard by Marriott Oxford South' },
            { date: '08/08–09', city: '倫敦', name: 'Novotel London Wembley' },
          ].map(({ date, city, name }) => (
            <li key={date} className="flex justify-between items-start border-b border-dashed border-gray-100 pb-3 last:border-0 last:pb-0">
              <div>
                <div className="text-[0.62rem] text-gray-400">{date} {city}</div>
                <div className="font-serif font-bold text-[#43473F] mt-0.5">{name}</div>
              </div>
              <span className="text-[0.55rem] border border-[#AD8B76]/50 text-[#AD8B76] px-1.5 py-0.5 rounded-sm tracking-widest shrink-0 ml-2 mt-0.5">宿</span>
            </li>
          ))}
        </ul>
        <p className="text-[0.68rem] text-gray-400 mt-3">※ 飯店可能因客滿改為「同級」飯店，完整候補清單請見「行程」頁各日住宿卡片。</p>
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
  )
}
