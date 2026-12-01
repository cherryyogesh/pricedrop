'use client';

import React from 'react';
import { AmazonAuthCard } from './amazon-auth-card';

interface LoginCardProps {
  onSuccess?: () => void;
  redirectUrl?: string;
}

export function LoginCard({ onSuccess, redirectUrl }: LoginCardProps) {
  return <AmazonAuthCard onSuccess={onSuccess} redirectUrl={redirectUrl} initialMode="login" />;
}
