"use client";

import { Home, MapPin, Menu, MessageSquare, Plus, User, Users, X, Globe, LogIn, UserPlus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { useUser } from '@/contexts/UserContext';
import { useGeolocation } from '@/contexts/GeolocationContext';

interface Props {
  locale: string;
}

export default function SiteHeader({ locale }: Props) {
  const { currentUser, loading: authLoading } = useUser();
  const { city, error: geoError, loading: geoLoading } = useGeolocation();
  const pathname = usePathname();
  const t = useTranslations('common');

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    if (isMenuOpen) {
      setIsMenuVisible(true);
    } else {
      const timer = setTimeout(() => setIsMenuVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isMenuOpen]);

  useEffect(() => {
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isMenuOpen]);

  const navLinks = [
    { name: t('home'), href: `/${locale}`, icon: Home },
    { name: t('hosts'), href: `/${locale}/hosts`, icon: Users },
    { name: t('messages'), href: `/${locale}/messages`, icon: MessageSquare },
  ];

  const userLinks = currentUser
    ? [
        { name: t('profile'), href: `/${locale}/profile` },
        { name: t('myTrips'), href: `/${locale}/trips` },
        { name: t('becomeHost'), href: `/${locale}/host`, icon: Plus },
      ]
    : [
        { name: t('login'), href: `/${locale}/login` },
        { name: t('signup'), href: `/${locale}/signup` },
      ];

  const nav = [
    { href: `/${locale}`, label: t('navigation.home') },
    { href: `/${locale}/search`, label: t('navigation.search') },
    { href: `/${locale}/blog`, label: t('navigation.blog') },
  ];

  const isActive = (href: string) => {
    if (href === `/${locale}`) {
      return pathname === href;
    }
    return pathname?.startsWith(href);
  };
  
  const getLocationText = () => {
    if (geoLoading) {
      return t('geolocation.determiningCity');
    }
    if (geoError) {
      return geoError;
    }
    if (city) {
      return city;
    }
    return t('geolocation.unknownCity');
  };

  // Removed AuthButtons component as it's now inlined in the JSX for better control

  return (
    <>
      <header className="sticky top-0 z-40 bg-gradient-to-r from-primary-900 to-primary-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between">
            <div className="flex items-center">
              <Link href={`/${locale}`} className="flex items-center space-x-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Couch</span>
              </Link>
              
              <nav className="hidden md:flex items-center space-x-1 ml-8">
                {nav.map((item) => {
                  const Icon = item.href.includes('hosts') ? Users : 
                              item.href.includes('messages') ? MessageSquare : Home;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive(item.href)
                          ? 'bg-white/10 text-white'
                          : 'text-white/80 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/10 text-sm text-white/90 hover:bg-white/15 transition-colors cursor-pointer">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">{getLocationText()}</span>
              </div>

              {!authLoading && (
                <div className="hidden md:flex items-center space-x-2">
                  {currentUser ? (
                    <Link
                      href="/profile"
                      className="flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="text-sm font-medium">{currentUser.displayName || t('profile')}</span>
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="flex items-center space-x-1 px-4 py-2 rounded-full text-sm font-medium text-white hover:bg-white/10 transition-colors"
                      >
                        <LogIn className="w-4 h-4 mr-1" />
                        {t('login')}
                      </Link>
                      <Link
                        href="/register"
                        className="flex items-center space-x-1 px-4 py-2 rounded-full bg-accent hover:bg-accent/90 text-white text-sm font-medium transition-colors"
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        {t('register')}
                      </Link>
                    </>
                  )}
                </div>
              )}

              <button
                onClick={() => setIsMenuOpen(true)}
                className="md:hidden p-2 -mr-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                aria-label={t('openMenu')}
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMenuVisible && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`fixed top-0 right-0 h-full w-full max-w-sm bg-gradient-to-b from-primary-900 to-primary-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
              isMenuOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <Globe className="w-6 h-6 text-white" />
                <span className="text-xl font-bold text-white">{t('brand.name')}</span>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 -mr-2 text-white/80 hover:text-white rounded-lg transition-colors"
                aria-label={t('closeMenu')}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 px-4 space-y-1">
              <div className="mb-6 p-3 rounded-lg bg-white/5">
                <div className="flex items-center text-sm text-white/80 mb-1">
                  <MapPin className="w-4 h-4 mr-2 text-accent" />
                  {t('yourLocation')}
                </div>
                <div className="text-white font-medium">
                  {getLocationText()}
                </div>
              </div>

              <div className="space-y-1">
                {nav.map((item) => {
                  const Icon = item.href.includes('hosts') ? Users : 
                              item.href.includes('messages') ? MessageSquare : Home;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                        isActive(item.href)
                          ? 'bg-white/10 text-white'
                          : 'text-white/90 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="pt-4 mt-4 border-t border-white/10">
                {currentUser ? (
                  <div className="space-y-2">
                    <Link
                      href="/profile"
                      className="flex items-center px-4 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <User className="w-5 h-5 mr-3" />
                      {t('profile')}
                    </Link>
                    <Link
                      href="/host"
                      className="flex items-center px-4 py-3 rounded-lg bg-accent hover:bg-accent/90 text-white font-medium transition-colors"
                    >
                      <Plus className="w-5 h-5 mr-3" />
                      {t('becomeHost')}
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href="/login"
                      className="flex items-center justify-center px-4 py-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      {t('login')}
                    </Link>
                    <Link
                      href="/register"
                      className="flex items-center justify-center px-4 py-3 rounded-lg bg-accent hover:bg-accent/90 text-white font-medium transition-colors"
                    >
                      <UserPlus className="w-5 h-5 mr-2" />
                      {t('register')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}