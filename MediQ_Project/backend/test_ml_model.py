import pymysql
import urllib.request
import json
from datetime import datetime, timedelta

def test_ml_predictions():
    print("=== MEDIQ ML PREDICTION TEST ===")
    
    conn = pymysql.connect(
        host='localhost', user='root', password='@SayHi_31', db='mediq_db'
    )
    
    try:
        with conn.cursor() as cursor:
            # 1. Ensure we have a test patient
            cursor.execute("SELECT id, abha_id FROM patients LIMIT 1")
            patient = cursor.fetchone()
            
            if not patient:
                print("No patients exist. Please create one in the Receptionist Dashboard first.")
                return
                
            patient_id = patient[0]
            abha_id = patient[1]
            
            print(f"Targeting Patient ID: {patient_id} (ABHA: {abha_id})")
            
            # 2. Clear their previous records to get a clean ML test
            cursor.execute("DELETE FROM medical_records WHERE patient_id = %s", (patient_id,))
            
            # 3. Inject Dummy Records perfectly mapping to Dengue from the CSV
            # Dengue in CSV: skin_rash, chills, joint_pain, vomiting, fatigue, high_fever, headache, nausea, loss_of_appetite, pain_behind_the_eyes, back_pain, malaise, muscle_pain, red_spots_over_body
            
            print("Injecting Dummy Data: 3 visits with Dengue symptoms...")
            records = [
                ("skin rash, chills, joint pain", datetime.now() - timedelta(days=2)),
                ("vomiting, fatigue, high fever, headache", datetime.now() - timedelta(days=1)),
                ("nausea, loss of appetite, pain behind the eyes, back pain, malaise, muscle pain, red spots over body", datetime.now())
            ]
            
            for symptoms, timestamp in records:
                cursor.execute(
                    "INSERT INTO medical_records (patient_id, symptoms, recorded_at, notes) VALUES (%s, %s, %s, 'ML Test')",
                    (patient_id, symptoms, timestamp)
                )
            
            conn.commit()
            print("Injection Successful.\n")
            
            # 4. Call the Python AI API using the abha_id
            print("Calling Python ML Engine API...")
            
            try:
                response = urllib.request.urlopen(f"http://localhost:5000/ai/analyze_patient/{abha_id}")
                data = json.loads(response.read().decode())
                
                print("\n=== ML API RESPONSE ===")
                print(f"PREDICTION : {data.get('prediction')}")
                print(f"REASON     : {data.get('reason')}")
                print(f"TREND ALERT: {data.get('alert')}")
                print("=======================")
            except Exception as e:
                print(f"API Error: {e}")
                
    finally:
        conn.close()

if __name__ == "__main__":
    test_ml_predictions()
