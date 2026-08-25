import pymysql
import urllib.request
import json
from datetime import datetime, timedelta
import random

def seed_and_test_realtime_data():
    print("=== MEDIQ REAL-TIME DATA SEEDER & ML TEST ===")
    
    conn = pymysql.connect(
        host='localhost', user='root', password='@SayHi_31', db='mediq_db'
    )
    
    try:
        with conn.cursor() as cursor:
            # 1. Clean existing patients and records to start fresh
            cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
            cursor.execute("TRUNCATE TABLE medical_records;")
            cursor.execute("TRUNCATE TABLE patients;")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
            
            # 2. Define diverse patient profiles and their matching CSV symptoms
            test_cases = [
                {
                    "name": "Arjun Patel", 
                    "abha": "73879323852001", 
                    "symptoms": "itching, skin rash, nodal skin eruptions", # Fungal infection
                    "disease": "Fungal infection"
                },
                {
                    "name": "Priya Singh", 
                    "abha": "73879323852002", 
                    "symptoms": "acidity, indigestion, headache, blurred and distorted vision", # Migraine (approximation)
                    "disease": "Migraine"
                },
                {
                    "name": "Rahul Sharma", 
                    "abha": "73879323852003", 
                    "symptoms": "vomiting, breathlessness, sweating, chest pain", # Heart attack
                    "disease": "Heart attack"
                },
                {
                    "name": "Neha Gupta", 
                    "abha": "73879323852004", 
                    "symptoms": "joint pain, neck pain, knee pain, hip joint pain", # Osteoarthristis
                    "disease": "Osteoarthristis"
                },
                 {
                    "name": "Vikram Desai", 
                    "abha": "73879323852005", 
                    "symptoms": "chills, vomiting, high fever, sweating, headache, nausea, muscle pain", # Malaria
                    "disease": "Malaria"
                }
            ]
            
            print(f"Loading {len(test_cases)} patients into the Triage Queue...")
            now = datetime.now()
            
            for case in test_cases:
                cursor.execute("""
                    INSERT INTO patients 
                    (abha_id, aadhaar_card, full_name, gender, phone_number, queue_status, check_in_time, assigned_department, priority_score) 
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                """, (
                    case["abha"], 
                    f"1234123412{case['abha'][-2:]}",  # Fake Aadhaar
                    case["name"], 
                    "Male" if random.choice([True, False]) else "Female", 
                    "9876543210", 
                    "WAITING", 
                    now, 
                    "GENERAL",
                    0
                ))
                
                patient_id = cursor.lastrowid
                
                # Insert their Medical Record (Triage Symptoms)
                # Randomize timestamp slightly to simulate a queue
                timestamp = now - timedelta(minutes=random.randint(5, 60))
                cursor.execute("""
                    INSERT INTO medical_records (patient_id, symptoms, recorded_at, notes) 
                    VALUES (%s, %s, %s, 'Real-time Seeder')
                """, (patient_id, case["symptoms"], timestamp))
                
            conn.commit()
            print("Database successfully seeded!\n")
            print("--- RUNNING AI PREDICTIONS ---")
            
            # 3. Call the Python AI API for each patient
            for case in test_cases:
                print(f"\nEvaluating Patient: {case['name']} (ABHA: {case['abha']})")
                print(f"Input Symptoms  : {case['symptoms']}")
                print(f"Expected Disease: {case['disease']}")
                
                try:
                    response = urllib.request.urlopen(f"http://localhost:5000/ai/analyze_patient/{case['abha']}")
                    data = json.loads(response.read().decode())
                    
                    print(f"--> AI PREDICTION  : {data.get('prediction')}")
                    print(f"--> REASON         : {data.get('reason')}")
                    
                    # Highlight if prediction matches expected
                    if data.get('prediction', '').lower() == case['disease'].lower():
                        print("--> ACCURACY       : ✅ MATCH")
                    else:
                        print("--> ACCURACY       : ❌ MISMATCH")
                        
                except Exception as e:
                    print(f"--> API Error: {e}")
                
                print("-" * 40)
                
    finally:
        conn.close()

if __name__ == "__main__":
    seed_and_test_realtime_data()
