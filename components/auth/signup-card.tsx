'use client';

import React from 'react';
import { AmazonAuthCard } from './amazon-auth-card';

interface SignupCardProps {
  onSuccess?: () => void;
  redirectUrl?: string;
}

export function SignupCard({ onSuccess, redirectUrl }: SignupCardProps) {
  return <AmazonAuthCard onSuccess={onSuccess} redirectUrl={redirectUrl} initialMode="signup" />;
}
