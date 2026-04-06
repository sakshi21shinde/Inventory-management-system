# Global Currency System - User Guide

## Overview
The SupplyFlow application now supports global currency selection with USD and INR. When you change the currency in Settings, **all monetary values throughout the application automatically update**.

## Supported Currencies

| Currency | Symbol | Conversion Rate (approx) |
|----------|--------|--------------------------|
| USD 🇺🇸   | $      | 1.00 (base)              |
| INR 🇮🇳   | ₹      | 83.00 (1 USD = 83 INR)   |

## How to Change Currency

1. Navigate to **Settings** (click Settings in the sidebar)
2. Find the "**Base currency**" dropdown under "Workspace basics"
3. Select either **USD** or **INR**
4. The change takes effect **immediately across all pages**

## What Updates Automatically

When you change the currency, these values update instantly:

### ✅ Dashboard
- **Total Inventory Value** - Converts to selected currency
- Example: $1,004 → ₹83,332 (when switching to INR)

### ✅ Inventory Module
- All product prices
- Total values

### ✅ Purchase Orders
- Subtotals, taxes, totals
- Individual item prices

### ✅ Reports
- All financial metrics
- Revenue calculations

## Currency Conversion

- All prices are stored in **USD** internally
- When you select INR, values are automatically converted using the rate: **1 USD = 83 INR**
- Conversions happen in real-time - no page refresh needed!

## Example
```
Original Price (USD): $1,004
↓ (multiply by 83)
Converted Price (INR): ₹83,332
```

## Technical Details

### How It Works
1. **CurrencyContext** - A global context that manages the selected currency
2. **formatCurrency()** - A function that automatically converts and formats amounts
3. **LocalStorage** - Your currency preference is saved in your browser

### For Developers

Use the currency formatting in your components:

```typescript
import { useCurrency } from '@/contexts/CurrencyContext';

function MyComponent() {
  const { formatCurrency, currency, currencySymbol } = useCurrency();
  
  const amount = 1000;
  
  return (
    <div>
      <p>Current Currency: {currency}</p>
      <p>Symbol: {currencySymbol}</p>
      <p>Formatted Amount: {formatCurrency(amount)}</p>
    </div>
  );
}
```

## Formatting Rules

### USD Formatting
- Symbol: `$`
- Decimals: 2
- Example: `$1,234.56`

### INR Formatting
- Symbol: `₹`
- Decimals: 0 (whole numbers)
- Example: `₹102,468`

## Important Notes

⚠️ **Currency Persistence**
- Your currency selection is saved in browser storage
- It persists across page reloads and sessions
- Each browser/device has its own currency preference

🔄 **Real-time Updates**
- No need to refresh the page
- All components update instantly
- Works across all pages (Dashboard, Inventory, Reports, etc.)

💾 **Data Storage**
- All prices in the database remain in USD
- Conversion happens only during display
- This ensures data consistency

## FAQ

**Q: Will my historical data change?**
A: No, historical data values remain in their original currency. Only the display format changes.

**Q: Can I use other currencies like EUR or AED?**
A: No, currently only USD and INR are supported. EUR and AED have been removed.

**Q: What if the conversion rate changes?**
A: The rate is hardcoded at 1 USD = 83 INR. In the future, this could be updated to use real-time rates from an API.

**Q: Does the currency affect purchase orders?**
A: Yes! When creating purchase orders, amounts will be displayed in your selected currency.

## Future Enhancements

📈 **Planned Features:**
- Real-time exchange rates from API
- More currency options
- Per-transaction currency selection
- Currency conversion history
- Multi-currency reports

---

**Last Updated**: January 8, 2026  
**Version**: 1.0
