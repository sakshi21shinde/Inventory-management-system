// SupplyFlow - Clear All Data Script
// Run this in your browser console (F12) to completely reset all data

console.log('🧹 Starting SupplyFlow Data Cleanup...');
console.log('=====================================\n');

// Get all localStorage keys
const allKeys = Object.keys(localStorage);
console.log(`📊 Total localStorage items: ${allKeys.length}`);

// Find SupplyFlow keys
const supplyflowKeys = allKeys.filter(key =>
    key.toLowerCase().includes('supplyflow') ||
    key.includes('admin') ||
    key.includes('user') ||
    key.includes('company') ||
    key.includes('plan') ||
    key.includes('global')
);

console.log(`\n🎯 Found ${supplyflowKeys.length} SupplyFlow-related items:`);
supplyflowKeys.forEach(key => console.log(`  - ${key}`));

// Ask for confirmation
if (supplyflowKeys.length > 0) {
    console.log('\n⚠️  Preparing to delete these items...');

    // Remove all SupplyFlow keys
    let removed = 0;
    supplyflowKeys.forEach(key => {
        try {
            localStorage.removeItem(key);
            removed++;
            console.log(`  ✅ Removed: ${key}`);
        } catch (error) {
            console.error(`  ❌ Failed to remove: ${key}`, error);
        }
    });

    console.log(`\n✨ Successfully removed ${removed} items!`);
    console.log('\n🔄 Reloading page in 2 seconds...');

    setTimeout(() => {
        window.location.reload();
    }, 2000);
} else {
    console.log('\n✅ No SupplyFlow data found - already clean!');
}

console.log('\n=====================================');
console.log('🎉 Cleanup complete!');
