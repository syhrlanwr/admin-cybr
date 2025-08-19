// Simple script to test realtime functionality
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gbawcxhljgftgfjvonkm.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdiYXdjeGhsamdmdGdmanZvbmttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2MzAxODMsImV4cCI6MjA3MDIwNjE4M30.WTQQD03Cbpuh2zX8Opy8EKUHBTWZJJ7mw5uQ8j1ZUFs';

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🚀 Starting realtime test...');

// Test 1: Check if we can connect to the database
async function testConnection() {
  try {
    console.log('📡 Testing database connection...');
    const { data, error } = await supabase.from('ftp').select('count').single();
    if (error) {
      console.error('❌ Database connection failed:', error.message);
      return false;
    }
    console.log('✅ Database connection successful');
    return true;
  } catch (err) {
    console.error('❌ Connection error:', err.message);
    return false;
  }
}

// Test 2: Set up realtime listener
function testRealtimeListener() {
  console.log('📺 Setting up realtime listener...');
  
  const subscription = supabase
    .channel('test-ftp-changes')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'ftp'
      },
      (payload) => {
        console.log('🎉 REALTIME INSERT DETECTED:');
        console.log('New record:', payload.new);
        console.log('Event type:', payload.eventType);
        console.log('Timestamp:', new Date().toISOString());
      }
    )
    .subscribe((status) => {
      console.log('📡 Subscription status:', status);
    });

  return subscription;
}

// Test 3: Insert test data
async function insertTestData() {
  try {
    console.log('💾 Inserting test data...');
    const testRecord = {
      nama: `CLI Test ${new Date().getTime()}`,
      address: `CLI Address ${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from('ftp')
      .insert([testRecord])
      .select();

    if (error) {
      console.error('❌ Insert failed:', error.message);
      return false;
    }
    
    console.log('✅ Test data inserted:', data[0]);
    return true;
  } catch (err) {
    console.error('❌ Insert error:', err.message);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('🔥 Starting Supabase Realtime Tests');
  console.log('=====================================');
  
  // Test connection
  const connectionOk = await testConnection();
  if (!connectionOk) {
    console.log('❌ Stopping tests - no database connection');
    return;
  }
  
  // Set up listener
  const subscription = testRealtimeListener();
  
  // Wait a bit for subscription to establish
  console.log('⏳ Waiting for subscription to establish...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Insert test data
  await insertTestData();
  
  // Wait for realtime event
  console.log('⏳ Waiting for realtime event (10 seconds)...');
  await new Promise(resolve => setTimeout(resolve, 10000));
  
  // Cleanup
  console.log('🧹 Cleaning up subscription...');
  subscription.unsubscribe();
  
  console.log('✅ Test completed!');
  process.exit(0);
}

runTests().catch(console.error);
