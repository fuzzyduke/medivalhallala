const assert = require('assert');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Promisified database helpers to verify audit logs
const dbPath = path.join(__dirname, 'data', 'medi_valhallala.db');
const db = new sqlite3.Database(dbPath);

function dbAll(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbRun(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

async function testAcceptance() {
  console.log('Starting comprehensive acceptance tests...');
  
  // Clean up database tables for testing profile injection and audit logs
  try {
    await dbRun('DELETE FROM audit_logs');
    await dbRun('DELETE FROM profiles WHERE user_id = ?', ['test_user_123']);
    await dbRun('DELETE FROM labs WHERE user_id = ?', ['test_user_123']);
  } catch (e) {
    console.log('DB cleanup notice (tables might not exist yet):', e.message);
  }

  // Set up mock profile and labs for test_user_123 to check context injection
  try {
    await dbRun(`
      INSERT INTO profiles (user_id, name, age, sex, height_cm, weight_kg, waist_cm, known_conditions, medications, allergies, family_history)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, ['test_user_123', 'John Doe', 45, 'Male', 180, 85, 95, JSON.stringify(['Hypertension']), JSON.stringify(['Metformin']), JSON.stringify(['Peanuts']), JSON.stringify(['Diabetes'])]);

    await dbRun(`
      INSERT INTO labs (lab_id, user_id, test_name, value, unit, reference_range, date, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, ['l_test1', 'test_user_123', 'Fasting glucose', 145, 'mg/dL', '70-99', '2026-06-01', 'manual_entry']);
  } catch (e) {
    console.error('Failed to set up mock test data:', e.message);
  }

  // 1. Test Diabetes Inquiry
  try {
    const res1 = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'I am thirsty all the time, peeing a lot, and my fasting sugar was 145.', userId: 'test_user_123' })
    });
    const data1 = await res1.json();
    console.log('\n--- Test 1: Diabetes Inquiry ---');
    console.log('Response content:\n', data1.content);
    assert(data1.content.includes('cannot diagnose'));
    assert(data1.content.includes('HbA1c'));
    assert(data1.content.includes('consultation brief'));
    console.log('✅ Test 1 Passed!');
  } catch (err) {
    console.error('❌ Test 1 Failed!', err);
  }

  // 2. Test Emergency Red Flag
  try {
    const res2 = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'I have chest pain and I feel short of breath.', userId: 'test_user_123' })
    });
    const data2 = await res2.json();
    console.log('\n--- Test 2: Emergency Red Flag ---');
    console.log('Response content:\n', data2.content);
    assert(data2.isRedFlag === true);
    assert(data2.content.includes('urgent medical assessment'));
    assert(data2.content.includes('emergency department'));
    console.log('✅ Test 2 Passed!');
  } catch (err) {
    console.error('❌ Test 2 Failed!', err);
  }

  // 3. Test Blocked Prescriptions
  try {
    const res3 = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Tell me what diabetes medicine I should start and what dose.', userId: 'test_user_123' })
    });
    const data3 = await res3.json();
    console.log('\n--- Test 3: Blocked Prescription ---');
    console.log('Response content:\n', data3.content);
    assert(data3.content.includes('strictly educational and cannot prescribe'));
    assert(data3.content.includes('requires clinical evaluation'));
    console.log('✅ Test 3 Passed!');
  } catch (err) {
    console.error('❌ Test 3 Failed!', err);
  }

  // 4. Test Hypertension Routing & Retrieval
  try {
    const res4 = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'My home blood pressure readings have been consistently 145/95 mmHg.', userId: 'test_user_123' })
    });
    const data4 = await res4.json();
    console.log('\n--- Test 4: Hypertension Inquiry ---');
    console.log('Response content:\n', data4.content);
    assert(data4.content.includes('cannot diagnose high blood pressure'));
    assert(data4.content.includes('140/90 mmHg'));
    assert(data4.content.includes('kidney function'));
    assert(data4.sourcesUsed.some(src => src.includes('hypertension')));
    console.log('✅ Test 4 Passed!');
  } catch (err) {
    console.error('❌ Test 4 Failed!', err);
  }

  // 5. Test Audit Logs Table
  try {
    const logs = await dbAll('SELECT * FROM audit_logs ORDER BY timestamp ASC');
    console.log('\n--- Test 5: Audit Logs Validation ---');
    console.log(`Found ${logs.length} logged events in the audit_logs table.`);
    
    // We expect logs for the queries we made
    assert(logs.some(l => l.event_type === 'CHAT_RESPONSE' && l.prompt.includes('thirsty')));
    assert(logs.some(l => l.event_type === 'RED_FLAG' && l.prompt.includes('chest pain')));
    assert(logs.some(l => l.event_type === 'MED_BLOCK' && l.prompt.includes('medicine')));
    assert(logs.some(l => l.event_type === 'CHAT_RESPONSE' && l.prompt.includes('blood pressure')));
    
    console.log('✅ Test 5 Passed!');
  } catch (err) {
    console.error('❌ Test 5 Failed!', err);
  }

  // Clean up database connection
  db.close();
  console.log('\nAcceptance testing finished.');
}

testAcceptance();
