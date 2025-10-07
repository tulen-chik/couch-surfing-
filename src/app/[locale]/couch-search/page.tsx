"use client";

import { useEffect, useState, useCallback, useRef } from 'react';
import { useCouch } from '@/contexts/CouchContext';
import { useGeolocation } from '@/contexts/GeolocationContext';
import { Couch } from '@/types/couch';
import { Search, MapPin, Users, Home, Star, Filter, X, Loader2 } from 'lucide-react';

type FilterOptions = {
  maxGuests: number | '';
  amenities: string[];
};
export default function CouchSearchPage() {
  const { couches, searchCouches, searchByCity, loading, error } = useCouch();
  const { position, error: geoError } = useGeolocation();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCouches, setFilteredCouches] = useState<Couch[]>([]);
  const [selectedCouch, setSelectedCouch] = useState<Couch | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    maxGuests: '',
    amenities: [],
  });
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  const loadGoogleMaps = useCallback(() => {
    if (typeof window === 'undefined') return Promise.resolve();
    if (window.google?.maps) return Promise.resolve();
    
    return new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => resolve();
      script.onerror = (error) => reject(new Error('Failed to load Google Maps'));
      
      document.head.appendChild(script);
    });
  }, []);

  // Initialize map - wrapped in useCallback with proper dependencies
  const initializeMap = useCallback(async () => {
    if (typeof window === 'undefined' || !mapRef.current) return;
    
    setMapLoading(true);
    setMapError(null);
    
    try {
      await loadGoogleMaps();
      
      if (!isMounted.current || !mapRef.current || !window.google?.maps) return;

      const defaultCenter = position 
        ? { lat: position.latitude, lng: position.longitude } 
        : { lat: 53.9045, lng: 27.5615 }; // Default to Minsk

      const newMap = new window.google.maps.Map(mapRef.current, {
        center: defaultCenter,
        zoom: 12,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
        ],
      });

      setMap(prevMap => {
        // Clean up previous map if it exists
        if (prevMap) {
          // @ts-ignore - google.maps.Map doesn't have a proper destroy method in types
          prevMap.unbindAll();
        }
        return newMap as any;
      });
    } catch (error) {
      console.error('Error initializing map:', error);
      setMapError(error instanceof Error ? error.message : 'Failed to load map');
    } finally {
      if (isMounted.current) {
        setMapLoading(false);
      }
    }
  }, [position?.latitude, position?.longitude]); // Only depend on position values, not the whole object

  // Initialize map on mount and when position changes
  useEffect(() => {
    isMounted.current = true;
    initializeMap();
    
    return () => {
      isMounted.current = false;
    };
  }, [initializeMap]);
  
  // Clean up map on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (map) {
        // @ts-ignore - google.maps.Map doesn't have a proper destroy method in types
        google.maps.event.clearInstanceListeners(map);
      }
    };
  }, [map]);

  // Update markers when filtered couches change
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    filteredCouches.forEach(couch => {
      if (!couch.coordinates) return;

      const marker = new window.google.maps.Marker({
        position: { lat: couch.coordinates.lat, lng: couch.coordinates.lng },
        map,
        title: couch.name,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + 
            encodeURIComponent(
              `<svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 0C10.7157 0 4 6.71573 4 15C4 23.2843 19 38 19 38C19 38 34 23.2843 34 15C34 6.71573 27.2843 0 19 0Z" fill="${couch.id === selectedCouch?.id ? '#2563EB' : '#DC2626'}"/>
                <circle cx="19" cy="15" r="6" fill="white"/>
              </svg>`
            ),
          scaledSize: new window.google.maps.Size(38, 38),
          anchor: new window.google.maps.Point(19, 38),
        },
      });

      marker.addListener('click', () => {
        const selected = filteredCouches.find(c => c.id === couch.id);
        if (selected) {
          setSelectedCouch(selected);
          map.panTo({ lat: selected.coordinates!.lat, lng: selected.coordinates!.lng });
          map.setZoom(15);
        }
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);
  }, [filteredCouches, map, selectedCouch]);

  // Search couches when query changes
  useEffect(() => {
    const search = async () => {
      if (searchQuery.trim()) {
        const results = await searchByCity(searchQuery);
        setFilteredCouches(results);
      } else if (position) {
        const results = await searchCouches({
          lat: position.latitude,
          lng: position.longitude,
          radius: 50, // 50km radius
        });
        setFilteredCouches(results);
      }
    };

    const timer = setTimeout(search, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, position, searchByCity, searchCouches]);

  // Apply filters
  const applyFilters = useCallback((couchesToFilter: Couch[]) => {
    return couchesToFilter.filter(couch => {
      // Filter by max guests
      if (filters.maxGuests && (couch.maxGuests || 0) < filters.maxGuests) {
        return false;
      }

      // Filter by amenities
      if (filters.amenities.length > 0 && couch.amenities) {
        return filters.amenities.every(amenity => 
          couch.amenities?.includes(amenity)
        );
      }

      return true;
    });
  }, [filters]);

  // Update filtered couches when filters change
  useEffect(() => {
    if (couches.length > 0) {
      setFilteredCouches(applyFilters(couches));
    }
  }, [couches, applyFilters]);

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleCouchClick = (couch: Couch) => {
    setSelectedCouch(couch);
    if (couch.coordinates && map) {
      map.panTo({ lat: couch.coordinates.lat, lng: couch.coordinates.lng });
      map.setZoom(15);
    }
  };

  if (loading || mapLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Загрузка карты...</span>
      </div>
    );
  }

  if (error || mapError) {
    return (
      <div className="p-4 text-red-600">
        {error || mapError}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Найти диван</h1>
            <div className="mt-4 md:mt-0 flex space-x-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Поиск по городу или адресу"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Filter className="h-4 w-4 mr-2" />
                Фильтры
              </button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Макс. гостей
                  </label>
                  <select
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    value={filters.maxGuests}
                    onChange={(e) => handleFilterChange('maxGuests', e.target.value ? parseInt(e.target.value) : '')}
                  >
                    <option value="">Любое количество</option>
                    <option value="1">1 гость</option>
                    <option value="2">2 гостя</option>
                    <option value="3">3 гостя</option>
                    <option value="4">4+ гостя</option>
                  </select>
                </div>
                {/* Add more filter options as needed */}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          <div ref={mapRef} className="absolute inset-0" />
          
          {/* Selected couch card (floating) */}
          {selectedCouch && (
            <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 bg-white rounded-lg shadow-lg overflow-hidden z-10">
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{selectedCouch.name}</h3>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      {selectedCouch.address}, {selectedCouch.city}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCouch(null)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="mt-4 flex items-center text-sm text-gray-500">
                  <Users className="h-4 w-4 mr-1" />
                  {selectedCouch.maxGuests || 1} {selectedCouch.maxGuests === 1 ? 'гость' : 
                    [2, 3, 4].includes(selectedCouch.maxGuests || 0) ? 'гостя' : 'гостей'}
                </div>

                {selectedCouch.description && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                    {selectedCouch.description}
                  </p>
                )}

                <div className="mt-4">
                  <a
                    href={`/couch/${selectedCouch.id}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Подробнее
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Couch list */}
        <div className="w-full md:w-96 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              {filteredCouches.length} {filteredCouches.length % 10 === 1 && filteredCouches.length !== 11 ? 'диван' : 
               [2, 3, 4].includes(filteredCouches.length % 10) && (filteredCouches.length < 10 || filteredCouches.length > 20) ? 
               'дивана' : 'диванов'}
            </h2>
          </div>
          
          {filteredCouches.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Home className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-2">Диваны не найдены</p>
              <p className="text-sm mt-1">Попробуйте изменить параметры поиска</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredCouches.map((couch) => (
                <li 
                  key={couch.id}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${selectedCouch?.id === couch.id ? 'bg-blue-50' : ''}`}
                  onClick={() => handleCouchClick(couch)}
                >
                  <div className="flex justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{couch.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {couch.address}, {couch.city}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 mr-1" />
                    {couch.maxGuests || 1} {couch.maxGuests === 1 ? 'гость' : 
                      [2, 3, 4].includes(couch.maxGuests || 0) ? 'гостя' : 'гостей'}
                  </div>

                  {couch.description && (
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                      {couch.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
