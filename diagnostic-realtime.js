// Detailed Supabase debugging script
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ydcklkitmejcvtztlxsq.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlkY2tsa2l0bWVqY3Z0enRseHNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNTQyNjUsImV4cCI6MjA2OTkzMDI2NX0.Op7Lxdj6LvlFDvUc3H-51OVkg1eFg4ls-U_YFSc3nN8';

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🔍 Running detailed Supabase diagnostic...');

// Check table info
async function checkTableInfo() {
  try {
    console.log('\n📋 Checking table structure...');
    const { data, error } = await supabase
      .from('ftp')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('❌ Table query failed:', error.message);
      return false;
    }
    
    console.log('✅ Table accessible');
    if (data.length > 0) {
      console.log('📊 Sample record structure:', Object.keys(data[0]));
    }
    return true;
  } catch (err) {
    console.error('❌ Table check error:', err.message);
    return false;
  }
}

// Test different realtime configurations
function testMultipleListeners() {
  console.log('\n🔄 Testing multiple realtime configurations...');
  
  // Test 1: Listen to all changes
  const sub1 = supabase
    .channel('test-all-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'ftp'
      },
      (payload) => {
        console.log('🎯 ALL EVENTS - Received:', payload.eventType, payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 All events subscription:', status);
    });

  // Test 2: Listen to INSERT only (original config)
  const sub2 = supabase
    .channel('test-insert-only')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'ftp'
      },
      (payload) => {
        console.log('🎯 INSERT ONLY - Received:', payload.eventType, payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 Insert only subscription:', status);
    });

  // Test 3: Listen to specific columns (in case of column restrictions)
  const sub3 = supabase
    .channel('test-columns')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'ftp',
        filter: 'nama=neq.null' // Non-null nama
      },
      (payload) => {
        console.log('🎯 FILTERED - Received:', payload.eventType, payload);
      }
    )
    .subscribe((status) => {
      console.log('📡 Filtered subscription:', status);
    });

  return [sub1, sub2, sub3];
}

// Main diagnostic
async function runDiagnostic() {
  console.log('🏥 Supabase Realtime Diagnostic');
  console.log('================================');
  
  // Check table
  const tableOk = await checkTableInfo();
  if (!tableOk) return;
  
  // Set up multiple listeners
  const subscriptions = testMultipleListeners();
  
  // Wait for all subscriptions
  console.log('\n⏳ Waiting for all subscriptions to establish...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Insert multiple test records
  console.log('\n💾 Inserting multiple test records...');
  
  for (let i = 1; i <= 3; i++) {
    const testRecord = {
      nama: `Diagnostic Test ${i} - ${new Date().getTime()}`,
      address: `Test Address ${i} - ${Math.random().toString(36).substr(2, 5)}`,
      created_at: new Date().toISOString()
    };
    
    console.log(`📝 Inserting record ${i}:`, testRecord.nama);
    
    try {
      const { data, error } = await supabase
        .from('ftp')
        .insert([testRecord])
        .select();

      if (error) {
        console.error(`❌ Insert ${i} failed:`, error.message);
      } else {
        console.log(`✅ Record ${i} inserted with ID:`, data[0].id);
      }
    } catch (err) {
      console.error(`❌ Insert ${i} error:`, err.message);
    }
    
    // Wait between inserts
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Wait for realtime events
  console.log('\n⏳ Waiting for realtime events (15 seconds)...');
  await new Promise(resolve => setTimeout(resolve, 15000));
  
  // Cleanup
  console.log('\n🧹 Cleaning up all subscriptions...');
  subscriptions.forEach(sub => sub.unsubscribe());
  
  console.log('✅ Diagnostic completed!');
  process.exit(0);
}

runDiagnostic().catch(console.error);
