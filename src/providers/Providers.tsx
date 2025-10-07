'use client';

import { ReactNode } from 'react';

import {
   AdminProvider,
   BlogAdminProvider,
   ChatProvider,
   DatabaseProvider,
   GeolocationProvider,
   CouchProvider,
   UserProvider
  } from '@/contexts';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <DatabaseProvider>
      <GeolocationProvider locale="ru"> 
        <UserProvider>
          <CouchProvider>
            <ChatProvider>
              <AdminProvider>
                <BlogAdminProvider>
                    {children}
                </BlogAdminProvider>
              </AdminProvider>
          </ChatProvider>
        </CouchProvider>
      </UserProvider>
    </GeolocationProvider>
  </DatabaseProvider>
);
} 