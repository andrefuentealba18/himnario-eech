"use client";

import { useState } from 'react';
import { AppSplash } from '@/components/app-splash';
import { ReactNode } from 'react';

interface SplashWrapperProps {
  children: ReactNode;
}

export function SplashWrapper({ children }: SplashWrapperProps) {
  const [splashVisible, setSplashVisible] = useState(true);

  return (
    <div className="relative z-[99]">
      {splashVisible ? (
        <AppSplash onFinish={() => setSplashVisible(false)} />
      ) : (
        <>{children}</>
      )}
    </div>
  );
}
