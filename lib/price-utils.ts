export function formatCurrency(amount: number, currency: string = 'INR'): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '₹0';
  }

  const curr = currency.toUpperCase();

  try {
    if (curr === 'INR') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(amount);
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString()}`;
  }
}

export function calculateSavings(lowestPrice: number, highestPrice: number) {
  if (!highestPrice || highestPrice <= lowestPrice) {
    return { savingsAmount: 0, savingsPercent: 0 };
  }

  const savingsAmount = highestPrice - lowestPrice;
  const savingsPercent = Number(((savingsAmount / highestPrice) * 100).toFixed(1));

  return { savingsAmount, savingsPercent };
}

export function calculateDiscount(currentPrice: number, originalPrice?: number | null) {
  if (!originalPrice || originalPrice <= currentPrice) {
    return 0;
  }

  const diff = originalPrice - currentPrice;
  return Number(((diff / originalPrice) * 100).toFixed(1));
}

export function formatTimeAgo(date: Date | string | number): string {
  const now = Date.now();
  const past = new Date(date).getTime();
  const diffMs = now - past;
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes === 1) return '1 min ago';
  if (diffMinutes < 60) return `${diffMinutes} mins ago`;
  if (diffHours === 1) return '1 hour ago';
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  return new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}
