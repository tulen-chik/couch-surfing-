"use client"

import { ChevronDown, Globe, List, Map as MapIcon, Search, Users, Home } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

// --- ИМПОРТЫ КОНТЕКСТОВ И ВСПОМОГАТЕЛЬНЫХ КОМПОНЕНТОВ ---
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"
import { useGeolocation } from "@/contexts/GeolocationContext" // Используем GeolocationContext
import { useCouch } from "@/contexts/CouchContext" // Используем новый CouchContext
import type { Couch } from '@/types/couch' // Импортируем тип данных Couch

// --- КОНСТАНТЫ ---
const POPULAR_CITIES = [
  { name: "Минск", value: "Минск" }, { name: "Гомель", value: "Гомель" },
  { name: "Гродно", value: "Гродно" }, { name: "Брест", value: "Брест" },
  { name: "Витебск", value: "Витебск" },
]
const DEBOUNCE_DELAY = 300;

// ===================================================================================
// КОМПОНЕНТ КАРТЫ (CouchesMap)
// ===================================================================================
const CouchesMap = React.memo(({
  couches,
  onCouchClick,
  userPosition,
}: {
  couches: Couch[]
  onCouchClick: (couchId: string) => void
  locale: string
  userPosition: { latitude: number; longitude: number } | null
}) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const isMounted = useRef(false)
  const [markers, setMarkers] = useState<google.maps.Marker[]>([])
  const [mapError, setMapError] = useState<string | null>(null)
  const [mapLoading, setMapLoading] = useState(true)

  useEffect(() => {
    isMounted.current = true
    initializeMap();
    return () => {
      isMounted.current = false
      markers.forEach((marker) => marker.setMap(null))
    }
  }, [couches, userPosition])

  const loadGoogleMaps = () => {
    if (window.google?.maps) return Promise.resolve()
    return new Promise<void>((resolve, reject) => {
      const scriptId = "google-maps-script"
      if (document.getElementById(scriptId)) {
        setTimeout(() => window.google?.maps ? resolve() : reject(new Error("Скрипт существует, но google.maps недоступен.")), 1000)
        return
      }
      const script = document.createElement("script")
      script.id = scriptId
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      if (!apiKey || apiKey.includes("YOUR_GOOGLE_MAPS_API_KEY")) return reject(new Error("Неверный или отсутствующий ключ API Google Maps"))
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.async = true
      script.defer = true
      const timeout = setTimeout(() => { script.remove(); reject(new Error("Время загрузки Google Maps истекло")) }, 15000)
      script.onload = () => { clearTimeout(timeout); resolve() }
      script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error("Не удалось загрузить скрипт Google Maps")) }
      document.head.appendChild(script)
    })
  }

  const initializeMap = async () => {
    setMapLoading(true)
    setMapError(null)
    try {
      await loadGoogleMaps()
      if (!isMounted.current || !mapRef.current || !window.google?.maps) return

      const couchesWithCoords = couches.filter((c) => c.coordinates)
      
      let center = { lat: 53.9045, lng: 27.5615 } // Минск по умолчанию
      if (userPosition) {
        center = { lat: userPosition.latitude, lng: userPosition.longitude };
      } else if (couchesWithCoords.length > 0) {
        const totalLat = couchesWithCoords.reduce((sum, c) => sum + (c.coordinates?.lat || 0), 0)
        const totalLng = couchesWithCoords.reduce((sum, c) => sum + (c.coordinates?.lng || 0), 0)
        center = { lat: totalLat / couchesWithCoords.length, lng: totalLng / couchesWithCoords.length }
      }

      const map = new window.google.maps.Map(mapRef.current, {
        center, zoom: 12, styles: [{ featureType: "poi.business", elementType: "labels", stylers: [{ visibility: "off" }] }],
        zoomControl: true, streetViewControl: false, mapTypeControl: false, fullscreenControl: false, gestureHandling: "greedy",
      })
      
      const newMarkers = couchesWithCoords.map((couch) => {
        const coords = couch.coordinates!
        const marker = new window.google.maps.Marker({
          position: coords, map, title: couch.name,
          icon: {
            url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`<svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 0C10.7157 0 4 6.71573 4 15C4 23.2843 19 38 19 38C19 38 34 23.2843 34 15C34 6.71573 27.2843 0 19 0Z" fill="#DC2626"/><circle cx="19" cy="15" r="6" fill="white"/></svg>`),
            scaledSize: new window.google.maps.Size(38, 38), anchor: new window.google.maps.Point(19, 38),
          }
        })
        const infoWindow = new window.google.maps.InfoWindow({ content: `<div class="p-1 font-sans"><h3 class="font-semibold text-gray-900">${couch.name}</h3><p class="text-sm text-gray-600">${couch.address}</p></div>` })
        marker.addListener("mouseover", () => infoWindow.open(map, marker))
        marker.addListener("mouseout", () => infoWindow.close())
        marker.addListener("click", () => onCouchClick(couch.id))
        return marker
      })
      if (isMounted.current) setMarkers(prev => { prev.forEach(m => m.setMap(null)); return newMarkers })
    } catch (error) {
      if (isMounted.current) setMapError(error instanceof Error ? error.message : "Неизвестная ошибка карты.")
    } finally {
      if (isMounted.current) setMapLoading(false)
    }
  }

  if (mapLoading) return <div className="w-full h-full flex items-center justify-center bg-gray-100"><LoadingSpinner/></div>
  if (mapError) return <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-center"><p className="text-red-800 text-sm font-medium mb-2">Не удалось загрузить карту</p><p className="text-red-700 text-xs mb-4">Ошибка: {mapError}</p><button onClick={initializeMap} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Попробовать снова</button></div>
  return <div ref={mapRef} className="w-full h-full rounded-lg border border-gray-200" />
});
CouchesMap.displayName = 'CouchesMap';

// ===================================================================================
// МЕМОИЗИРОВАННЫЕ ДОЧЕРНИЕ КОМПОНЕНТЫ
// ===================================================================================
const CitySelector = React.memo(({ currentCity, onCityChange }: { currentCity: string | null; onCityChange: (city: string) => void; }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [customCity, setCustomCity] = useState("")
  const [showCustomInput, setShowCustomInput] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const popularCities = POPULAR_CITIES

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setShowCustomInput(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleCitySelect = (city: string) => { onCityChange(city); setIsOpen(false); setShowCustomInput(false); setCustomCity("") }
  const handleCustomCitySubmit = (e: React.FormEvent) => { e.preventDefault(); if (customCity.trim()) { onCityChange(customCity.trim()); setCustomCity(""); setShowCustomInput(false); setIsOpen(false) } }

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 hover:border-gray-400 transition-all duration-200 text-sm font-medium shadow-sm">
        <Globe className="w-4 h-4 text-gray-500" />
        <span className="max-w-[140px] truncate">{currentCity || "Выберите город"}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Популярные города</h3>
            <div className="grid grid-cols-2 gap-1">{popularCities.map((city) => (<button key={city.value} onClick={() => handleCitySelect(city.value)} className="text-left px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition-colors">{city.name}</button>))}</div>
          </div>
          <div className="p-4">
            {!showCustomInput ? (<button onClick={() => setShowCustomInput(true)} className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium">Выбрать другой город</button>) : (
              <form onSubmit={handleCustomCitySubmit} className="space-y-3">
                <input type="text" value={customCity} onChange={(e) => setCustomCity(e.target.value)} placeholder="Введите название города" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" autoFocus />
                <div className="flex gap-2">
                  <button type="submit" disabled={!customCity.trim()} className="flex-1 px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">Подтвердить</button>
                  <button type="button" onClick={() => { setShowCustomInput(false); setCustomCity("") }} className="flex-1 px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Отмена</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
});
CitySelector.displayName = 'CitySelector';

const CouchCard = React.memo(({ couch, locale }: { couch: Couch; locale: string }) => {
  const formatAddress = (fullAddress: string) => { if (!fullAddress) return ""; return fullAddress.split(",").slice(0, 2).join(",").trim() };

  return (
    <div className="border-b border-gray-100 p-4 hover:bg-gray-50 transition-colors duration-200 group">
      <div className="flex-1 min-w-0">
        <Link href={`/${locale}/couches/${couch.id}`}><h3 className="text-base font-semibold text-gray-900 group-hover:text-rose-600 line-clamp-2 mb-1">{couch.name}</h3></Link>
        
        <div className="flex items-center gap-1 mb-2">
          <Home className="w-3 h-3 text-gray-400" />
          <span className="text-sm text-gray-600">{formatAddress(couch.address)}</span>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-2">{couch.description || "Описание не предоставлено."}</p>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <Users className="w-4 h-4 text-gray-500" />
            <span>Макс. гостей: {couch.maxGuests || 'Не указано'}</span>
          </div>
        </div>
      </div>
    </div>
  );
});
CouchCard.displayName = 'CouchCard';

// ===================================================================================
// ОСНОВНОЙ КОМПОНЕНТ СТРАНИЦЫ
// ===================================================================================
export default function SearchPage() {
  const locale = useParams().locale as string;

  // --- ИСПОЛЬЗОВАНИЕ КОНТЕКСТОВ ---
  const { searchByCity, loading: couchLoading } = useCouch();
  const { city: userCity, position, loading: geoLoading } = useGeolocation();

  // --- СОСТОЯНИЯ ---
  const [couches, setCouches] = useState<Couch[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [manualCity, setManualCity] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  
  const currentCity = manualCity || userCity;

  // Отложенный поиск
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), DEBOUNCE_DELAY);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Загрузка каучей при смене города
  useEffect(() => {
    const fetchCouches = async () => {
      if (!currentCity) return;
      
      try {
        const results = await searchByCity(currentCity);
        setCouches(results);
      } catch (error) {
        console.error("Не удалось загрузить каучи:", error);
        setCouches([]); // Очищаем результаты при ошибке
      }
    };

    fetchCouches();
  }, [currentCity, searchByCity]);

  // Фильтрация каучей по поисковому запросу
  const filteredCouches = useMemo(() => {
    let filtered = couches;
    const qLower = debouncedQuery.trim().toLowerCase();
    
    if (qLower) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(qLower) || 
        c.description?.toLowerCase().includes(qLower) ||
        c.address.toLowerCase().includes(qLower)
      );
    }
    
    // Фильтруем только активные каучи
    return filtered.filter(c => c.isActive);
  }, [couches, debouncedQuery]);

  const handleCityChange = useCallback((city: string) => { setManualCity(city); }, []);
  const handleCouchClick = useCallback((couchId: string) => {
    console.log("Нажат маркер на карте для кауча:", couchId);
    setMobileView('list');
  }, []);

  const isLoading = geoLoading || couchLoading;

  return (
    <div className="h-screen flex flex-col md:flex-row bg-gray-50 overflow-hidden">
      {/* --- ЛЕВАЯ КОЛОНКА (СПИСОК И ФИЛЬТРЫ) --- */}
      <div className={`w-full md:w-2/5 lg:w-1/3 flex flex-col h-full bg-white border-r border-gray-200 ${mobileView === 'list' ? 'flex' : 'hidden'} md:flex`}>
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Поиск по названию, адресу, описанию..." className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500" />
          </div>
          <div className="mt-3 flex gap-2">
            <CitySelector currentCity={currentCity} onCityChange={handleCityChange} />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-gray-500 p-10"><LoadingSpinner /></div>
          ) : (
            filteredCouches.length === 0 ? (
              <div className="text-center text-gray-500 p-10">
                <p className="font-medium">Ничего не найдено</p>
                <p className="text-sm mt-1">Попробуйте изменить город или поисковый запрос</p>
              </div>
            ) : (
              <div>
                {filteredCouches.map((couch) => (
                  <CouchCard key={couch.id} couch={couch} locale={locale} />
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* --- ПРАВАЯ КОЛОНКА (КАРТА) --- */}
      <div className={`flex-1 h-full min-w-0 ${mobileView === 'map' ? 'block' : 'hidden'} md:block`}>
        <CouchesMap couches={filteredCouches} onCouchClick={handleCouchClick} locale={locale} userPosition={position} />
      </div>

      {/* --- КНОПКА ПЕРЕКЛЮЧЕНИЯ ДЛЯ МОБИЛЬНЫХ --- */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <button onClick={() => setMobileView(prev => prev === 'list' ? 'map' : 'list')} className="w-14 h-14 bg-rose-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-rose-700 transition-all">
          {mobileView === 'list' ? <MapIcon className="w-6 h-6" /> : <List className="w-6 h-6" />}
        </button>
      </div>
    </div>
  )
}