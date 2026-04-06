// Run this in browser console (F12) to change currency to INR

// Update admin settings currency
const adminSettings = localStorage.getItem('supplyflow_admin_settings');
if (adminSettings) {
    const settings = JSON.parse(adminSettings);
    settings.platform.currency = 'INR';
    localStorage.setItem('supplyflow_admin_settings', JSON.stringify(settings));
    console.log('✅ Admin currency updated to INR');
}

// Update user settings currency (if exists)
const userSettings = localStorage.getItem('settings');
if (userSettings) {
    const settings = JSON.parse(userSettings);
    settings.currency = 'INR';
    localStorage.setItem('settings', JSON.stringify(settings));
    console.log('✅ User currency updated to INR');
}

console.log('🔄 Please refresh the page to see changes');
alert('Currency updated to INR! Please refresh the page.');
