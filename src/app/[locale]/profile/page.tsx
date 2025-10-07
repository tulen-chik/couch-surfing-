'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useUser } from '@/contexts/index';
import { useCouch } from '@/contexts/CouchContext';
import type { Couch } from '@/types/couch';
import { Loader2, Plus, Edit, Trash2, MapPin, Users, Calendar, Home, X } from 'lucide-react';

// ===================================================================================
// КОМПОНЕНТ ВЫБОРА МЕСТОПОЛОЖЕНИЯ НА КАРТЕ (LocationPicker)
// ===================================================================================

interface LocationData {
  coords: { lat: number; lng: number };
  address: string;
  city: string;
  country: string;
}

const LocationPicker = ({
  initialPosition,
  onLocationSelect,
  onClose,
}: {
  initialPosition?: { lat: number; lng: number };
  onLocationSelect: (locationData: LocationData) => void;
  onClose: () => void;
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(false);
  const [marker, setMarker] = useState<google.maps.Marker | null>(null);
  const [geocoder, setGeocoder] = useState<google.maps.Geocoder | null>(null);
  
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const loadGoogleMaps = useCallback(() => {
    if (window.google?.maps) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      const scriptId = "google-maps-script";
      if (document.getElementById(scriptId)) {
        setTimeout(() => window.google?.maps ? resolve() : reject(new Error("Скрипт существует, но google.maps недоступен.")), 1000);
        return;
      }
      const script = document.createElement("script");
      script.id = scriptId;
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey || apiKey.includes("YOUR_GOOGLE_MAPS_API_KEY")) {
        return reject(new Error("Ключ API Google Maps не настроен"));
      }
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Не удалось загрузить скрипт Google Maps"));
      document.head.appendChild(script);
    });
  }, []);

  const reverseGeocode = useCallback((latLng: google.maps.LatLng) => {
    if (!geocoder) return;
    setIsGeocoding(true);
    setMapError(null);
    geocoder.geocode({ location: latLng }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        const firstResult = results[0];
        let city = '';
        let country = '';

        for (const component of firstResult.address_components) {
          if (component.types.includes('locality')) {
            city = component.long_name;
          }
          if (component.types.includes('country')) {
            country = component.long_name;
          }
        }
        
        setSelectedLocation({
          coords: { lat: latLng.lat(), lng: latLng.lng() },
          address: firstResult.formatted_address,
          city: city,
          country: country,
        });
      } else {
        setMapError(`Не удалось определить адрес: ${status}`);
        setSelectedLocation(null); // Сбрасываем выбор, если адрес не найден
      }
      setIsGeocoding(false);
    });
  }, [geocoder]);

  useEffect(() => {
    isMounted.current = true;
    const initializeMap = async () => {
      try {
        await loadGoogleMaps();
        if (!isMounted.current || !mapRef.current || !window.google?.maps) return;

        if (!geocoder) {
            setGeocoder(new window.google.maps.Geocoder());
        }
        
        // Если geocoder еще не инициализирован, выходим и ждем следующего рендера
        if (!geocoder) return;

        const map = new window.google.maps.Map(mapRef.current, {
          center: initialPosition || { lat: 53.9045, lng: 27.5615 },
          zoom: initialPosition ? 15 : 10,
          gestureHandling: "greedy",
          streetViewControl: false,
          mapTypeControl: false,
        });

        const newMarker: any = new window.google.maps.Marker({
          position: initialPosition || map.getCenter(),
          map,
          draggable: true,
          title: "Перетащите, чтобы выбрать точное местоположение",
        });

        if (newMarker.getPosition()) {
            reverseGeocode(newMarker.getPosition()!);
        }

        map.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            newMarker.setPosition(e.latLng);
            reverseGeocode(e.latLng);
          }
        });

        newMarker.addListener('dragend', (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            reverseGeocode(e.latLng);
          }
        });

        setMarker(newMarker);

      } catch (error) {
        setMapError(error instanceof Error ? error.message : "Неизвестная ошибка карты.");
      }
    };

    initializeMap();

    return () => {
      isMounted.current = false;
      if (marker) marker.setMap(null);
    };
  // ===================================================================================
  // ИСПРАВЛЕНИЕ: Добавляем geocoder и reverseGeocode в массив зависимостей
  // ===================================================================================
  }, [geocoder, reverseGeocode, initialPosition, loadGoogleMaps]);

  const handleConfirm = () => {
    if (selectedLocation) {
      onLocationSelect(selectedLocation);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl h-[80vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium">Выберите местоположение</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-grow relative">
          {mapError && !isGeocoding && <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 p-2 bg-red-100 text-red-700 text-xs rounded-md shadow-lg">{mapError}</div>}
          <div ref={mapRef} className="w-full h-full" />
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-white bg-opacity-80 backdrop-blur-sm">
            {isGeocoding ? (
              <div className="flex items-center text-sm text-gray-500"><Loader2 className="w-4 h-4 mr-2 animate-spin" />Определение адреса...</div>
            ) : selectedLocation ? (
              <div className="text-sm text-gray-800 font-medium">{selectedLocation.address}</div>
            ) : (
              <div className="text-sm text-gray-500">Кликните на карту, чтобы выбрать место</div>
            )}
          </div>
        </div>
        <div className="p-4 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Отмена</button>
          <button onClick={handleConfirm} disabled={!selectedLocation || isGeocoding} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed">Подтвердить</button>
        </div>
      </div>
    </div>
  );
};


// ===================================================================================
// ОСНОВНОЙ КОМПОНЕНТ СТРАНИЦЫ (ProfilePage)
// ===================================================================================
export default function ProfilePage() {
  const { currentUser } = useUser();
  const {
    couches,
    userCouches,
    createCouch,
    updateCouch,
    deleteCouch,
    fetchUserCouches,
    loading,
    error
  } = useCouch();

  const [activeTab, setActiveTab] = useState('my-couches');
  const [isCreatingCouch, setIsCreatingCouch] = useState(false);
  const [editingCouch, setEditingCouch] = useState<Couch | null>(null);
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const [formData, setFormData] = useState<Partial<Couch>>({
    name: '', address: '', city: '', country: '', description: '',
    maxGuests: 1, amenities: [], houseRules: [], isActive: true, coordinates: undefined,
  });

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    if (currentUser?.userId) {
      fetchUserCouches(currentUser.userId);
    }
  }, [currentUser?.userId, fetchUserCouches]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: Number(value) }));
  };

  const handleLocationSelect = (locationData: LocationData) => {
    setFormData(prev => ({
      ...prev,
      coordinates: locationData.coords,
      address: locationData.address,
      city: locationData.city,
      country: locationData.country,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.userId) {
      showNotification('Пользователь не авторизован', 'error');
      return;
    }

    try {
      if (editingCouch) {
        await updateCouch(editingCouch.id, formData);
        showNotification('Диван успешно обновлен');
      } else {
        const newCouchData: Omit<Couch, 'id'> = {
          ...formData,
          name: formData.name || '',
          address: formData.address || '',
          city: formData.city || '',
          country: formData.country || '',
          isActive: formData.isActive !== undefined ? formData.isActive : true,
          createdBy: currentUser.userId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await createCouch(`couch_${Date.now()}`, newCouchData, currentUser.userId);
        showNotification('Диван успешно создан');
      }

      setFormData({
        name: '', address: '', city: '', country: '', description: '',
        maxGuests: 1, amenities: [], houseRules: [], isActive: true, coordinates: undefined,
      });
      setEditingCouch(null);
      setIsCreatingCouch(false);
    } catch (err) {
      console.error('Error saving couch:', err);
      showNotification(err instanceof Error ? err.message : 'Ошибка при сохранении дивана', 'error');
    }
  };

  const handleCreateCouchClick = () => {
    setIsCreatingCouch(true);
    setEditingCouch(null);
    setFormData({
      name: '', address: '', city: '', country: '', description: '',
      maxGuests: 1, amenities: [], houseRules: [], isActive: true, coordinates: undefined,
    });
  };

  const handleEditCouch = (couch: Couch) => {
    setEditingCouch(couch);
    setFormData({ ...couch });
    setIsCreatingCouch(true);
  };

  const handleDeleteCouch = async (couchId: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот диван?')) {
      try {
        await deleteCouch(couchId);
        showNotification('Диван успешно удален');
      } catch (err) {
        console.error(err);
        showNotification('Ошибка при удалении дивана', 'error');
      }
    }
  };

  const userOwnedCouches = useMemo(() => couches.filter(couch =>
    userCouches?.couches.some(uc => uc.id === couch.id && uc.role === 'owner')
  ), [couches, userCouches]);

  const userMemberCouches = useMemo(() => couches.filter(couch =>
    userCouches?.couches.some(uc => uc.id === couch.id && uc.role === 'member')
  ), [couches, userCouches]);

  if (loading && !userCouches) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {isMapOpen && (
        <LocationPicker
          initialPosition={formData.coordinates}
          onLocationSelect={handleLocationSelect}
          onClose={() => setIsMapOpen(false)}
        />
      )}

      {notification && (
        <div className={`fixed top-5 right-5 z-50 p-4 rounded-md shadow-lg ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {notification.message}
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Ваш профиль</h1>
          <p className="text-gray-500">{currentUser?.email}</p>
        </div>
        <button
          onClick={handleCreateCouchClick}
          className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="mr-2 h-4 w-4" /> Добавить диван
        </button>
      </div>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('my-couches')}
            className={`${activeTab === 'my-couches' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Мои диваны
          </button>
        </nav>
      </div>

      {activeTab === 'my-couches' && (
        <div className="space-y-6">
          {isCreatingCouch && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">{editingCouch ? 'Редактировать диван' : 'Добавить новый диван'}</h3>
                <p className="mt-1 text-sm text-gray-500">{editingCouch ? 'Обновите информацию о диване' : 'Заполните детали, чтобы добавить новый диван'}</p>
              </div>
              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">Название дивана</label>
                      <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} placeholder="Уютная квартира в центре" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                      <label htmlFor="maxGuests" className="block text-sm font-medium text-gray-700">Максимум гостей</label>
                      <input type="number" id="maxGuests" name="maxGuests" min="1" value={formData.maxGuests} onChange={handleNumberInputChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Местоположение</label>
                    <div className="mt-2 flex items-center gap-4">
                      <button type="button" onClick={() => setIsMapOpen(true)} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                        <MapPin className="inline w-4 h-4 mr-2" />
                        {formData.coordinates ? 'Изменить на карте' : 'Выбрать на карте'}
                      </button>
                      {formData.coordinates && (
                        <div className="text-sm text-gray-500">
                          Точка выбрана
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700">Адрес</label>
                      <input type="text" id="address" name="address" value={formData.address} onChange={handleInputChange} placeholder="ул. Примерная, 123, кв. 45" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700">Город</label>
                      <input type="text" id="city" name="city" value={formData.city} onChange={handleInputChange} placeholder="Москва" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                    <div>
                      <label htmlFor="country" className="block text-sm font-medium text-gray-700">Страна</label>
                      <input type="text" id="country" name="country" value={formData.country} onChange={handleInputChange} placeholder="Россия" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">Описание</label>
                    <textarea id="description" name="description" value={formData.description} onChange={handleInputChange} placeholder="Расскажите о вашем жилье..." rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => { setIsCreatingCouch(false); setEditingCouch(null); }} className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    Отмена
                  </button>
                  <button type="submit" disabled={loading} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50">
                    {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Сохранение...</>) : editingCouch ? 'Обновить диван' : 'Добавить диван'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {userOwnedCouches.length === 0 && !isCreatingCouch ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
              <Home className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Пока нет диванов</h3>
              <p className="mt-1 text-sm text-gray-500">Начните с добавления своего первого дивана.</p>
              <button onClick={handleCreateCouchClick} className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="mr-2 h-4 w-4" /> Добавить диван
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userOwnedCouches.map((couch) => (
                <div key={couch.id} className="bg-white overflow-hidden shadow rounded-lg flex flex-col">
                  <div className="px-6 py-4 flex-grow">
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-medium text-gray-900 flex-1 pr-2">{couch.name}</h3>
                      <div className="flex space-x-2 flex-shrink-0">
                        <button type="button" onClick={() => handleEditCouch(couch)} className="text-gray-400 hover:text-gray-500"><Edit className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDeleteCouch(couch.id)} className="text-red-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <p className="mt-1 flex items-center text-sm text-gray-500"><MapPin className="h-4 w-4 mr-1 flex-shrink-0" />{couch.city}, {couch.country}</p>
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 line-clamp-3">{couch.description || 'Нет описания.'}</p>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                        <span className="flex items-center"><Users className="h-4 w-4 mr-1" />{couch.maxGuests} {getRussianPlural(couch.maxGuests || 0, 'гость', 'гостя', 'гостей')}</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${couch.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{couch.isActive ? 'Доступен' : 'Недоступен'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'member-couches' && (
        <div>
          {userMemberCouches.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Нет диванов</h3>
              <p className="mt-1 text-sm text-gray-500">Вы пока не являетесь участником ни одного дивана.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userMemberCouches.map((couch) => (
                <div key={couch.id} className="bg-white overflow-hidden shadow rounded-lg flex flex-col">
                   <div className="px-6 py-4 flex-grow">
                    <h3 className="text-lg font-medium text-gray-900">{couch.name}</h3>
                    <p className="mt-1 flex items-center text-sm text-gray-500"><MapPin className="h-4 w-4 mr-1 flex-shrink-0" />{couch.city}, {couch.country}</p>
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 line-clamp-3">{couch.description || 'Нет описания.'}</p>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                        <span className="flex items-center"><Users className="h-4 w-4 mr-1" />{couch.maxGuests} {getRussianPlural(couch.maxGuests || 0, 'гость', 'гостя', 'гостей')}</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${couch.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{couch.isActive ? 'Доступен' : 'Недоступен'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && (<div className="mt-4 p-4 bg-red-50 text-red-700 rounded-md">{error}</div>)}
    </div>
  );
}

// Вспомогательная функция для правильного склонения слова "гость"
function getRussianPlural(n: number, one: string, few: string, many: string): string {
  n = Math.abs(n) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}