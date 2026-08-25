import pymysql
from datetime import datetime, timedelta
import random

def trigger_outbreak_scenario():
    print("=== MEDIQ OUTBREAK SIMULATION ===")
    
    conn = pymysql.connect(
        host='localhost', user='root', password='@SayHi_31', db='mediq_db'
    )
    
    try:
        with conn.cursor() as cursor:
            # We need at least one patient ID to attach records to.
            # Even if it's the same patient 6 times, the logic scans the `medical_records` table volume.
            cursor.execute("SELECT id FROM patients LIMIT 1")
            patient = cursor.fetchone()
            
            if not patient:
                print("No patients exist. Create at least 1 patient in the Receptionist portal.")
                return
                
            patient_id = patient[0]
            
            print("Step 1: Injecting 6 cases of Dengue in the last 72 hours...")
            
            # The app.py checks for "dengue" keyword.
            dengue_symptoms = "high fever, body ache, joint pain, rash, extreme fatigue, dengue suspected"
            
            for i in range(6):
                # Randomize timestamp within the last 48 hours
                hours_ago = random.randint(1, 48)
                timestamp = datetime.now() - timedelta(hours=hours_ago)
                
                cursor.execute(
                    "INSERT INTO medical_records (patient_id, symptoms, recorded_at, notes) VALUES (%s, %s, %s, 'Outbreak Sim Test')",
                    (patient_id, dengue_symptoms, timestamp)
                )
                
            conn.commit()
            print("Step 2: Injection Complete! 6 Dengue cases added to medical_records.")
            print("\nNow, wait 10 seconds for the Python AI Engine text terminal to scan the database.")
            print("You should see: 🚨🚨 CRITICAL OUTBREAK: DENGUE (6 cases in 72H) 🚨🚨")
            print("And the Red Alert should appear on the Admin Dashboard!")
            
    finally:
        conn.close()

if __name__ == "__main__":
    trigger_outbreak_scenario()
