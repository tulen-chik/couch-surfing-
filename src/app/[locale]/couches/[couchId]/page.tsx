'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useCouch } from '@/contexts/CouchContext';
import type { Couch } from '@/types/couch';
import { Loader2, MapPin, Users, Home, AlertTriangle, BedDouble } from 'lucide-react';

// Вспомогательная функция для правильного склонения слова "гость"
function getRussianPlural(n: number, one: string, few: string, many: string): string {
  n = Math.abs(n) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

export default function CouchDetailPage() {
  const params = useParams();
  const couchId = params.couchId as string;

  const { fetchCouch } = useCouch();
  const [couch, setCouch] = useState<Couch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (couchId) {
      const loadCouchData = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await fetchCouch(couchId);
          if (data) {
            setCouch(data);
          } else {
            setError('Диван с таким ID не найден.');
          }
        } catch (err) {
          setError('Произошла ошибка при загрузке данных.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };

      loadCouchData();
    }
  }, [couchId, fetchCouch]);

  // Состояние загрузки
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  // Состояние ошибки
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">Ошибка</h2>
        <p className="text-gray-600 mt-2">{error}</p>
      </div>
    );
  }

  // Если кауч не найден (на всякий случай)
  if (!couch) {
    return null; // Или можно вернуть компонент "Не найдено"
  }

  // Основная разметка страницы
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden max-w-4xl mx-auto">
          <div className="p-6 md:p-8">
            {/* Заголовок */}
            <div className="border-b border-gray-200 pb-4 mb-6">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">{couch.name}</h1>
              <div className="flex items-center text-gray-500 mt-2">
                <MapPin className="w-5 h-5 mr-2 flex-shrink-0" />
                <span>{couch.city}, {couch.country}</span>
              </div>
            </div>

            {/* Основная информация */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="flex items-start">
                <Users className="w-6 h-6 mr-3 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Максимум гостей</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {couch.maxGuests ? `${couch.maxGuests} ${getRussianPlural(couch.maxGuests, 'гость', 'гостя', 'гостей')}` : 'Не указано'}
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <Home className="w-6 h-6 mr-3 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Адрес</p>
                  <p className="text-lg font-semibold text-gray-800">{couch.address}</p>
                </div>
              </div>
              <div className="flex items-start">
                <BedDouble className="w-6 h-6 mr-3 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-gray-500">Статус</p>
                  <p className={`text-lg font-semibold ${couch.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {couch.isActive ? 'Доступен для гостей' : 'Временно недоступен'}
                  </p>
                </div>
              </div>
            </div>

            {/* Описание */}
            {couch.description && (
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Описание</h2>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {couch.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}