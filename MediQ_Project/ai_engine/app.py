import time
import threading
import schedule
import pymysql
import re
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)

import os
import ssl

DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_USER = os.getenv('DB_USER', 'root')
DB_PASS = os.getenv('DB_PASSWORD', '@SayHi_31')
DB_NAME = os.getenv('DB_NAME', 'mediq_db')
DB_PORT = int(os.getenv('DB_PORT', 3306))

INFECTIOUS_DISEASES = ["fever", "typhoid", "malaria", "dengue", "cold", "bronchitis", "cholera", "flu"]

# ML Model Components
vectorizer = TfidfVectorizer()
clf = RandomForestClassifier(n_estimators=100, random_state=42)

def get_db_connection():
    # Use standard system SSL certificates required for TiDB Serverless
    ctx = ssl.create_default_context()
    return pymysql.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASS,
        database=DB_NAME, # PyMySQL prefers 'database' instead of 'db' sometimes, but both work
        cursorclass=pymysql.cursors.DictCursor,
        ssl=ctx
    )

import os

def train_model():
    """ Generates a dataset from Testing.csv and trains the RandomForest model in memory """
    print(f"[{datetime.now()}] AI ENGINE: Loading Dataset & Training ML Model...")
    
    csv_path = os.path.join(os.path.dirname(__file__), "Testing.csv")
    
    try:
        df_raw = pd.read_csv(csv_path)
        
        # The CSV uses one-hot encoding for symptoms, but our system uses NLP strings.
        # We process the CSV to map the '1's back into symptom strings so the TfidfVectorizer can learn them.
        symptom_columns = df_raw.columns[:-1] # All columns except 'prognosis'
        
        parsed_data = []
        for index, row in df_raw.iterrows():
            symptoms_present = [col.replace("_", " ") for col in symptom_columns if row[col] == 1]
            symptoms_string = " ".join(symptoms_present)
            parsed_data.append((symptoms_string, row["prognosis"]))
            
        df = pd.DataFrame(parsed_data, columns=["Symptoms", "Diagnosis"])
        
        # Expand dataset artificially if it's too small for stability (optional)
        if len(df) < 100:
            df = pd.concat([df]*5, ignore_index=True)
            
    except Exception as e:
        print(f"[{datetime.now()}] AI ENGINE ERROR: Could not load Testing.csv. Falling back to synthetic data. Error: {e}")
        # Fallback synthetic data
        data = [
            ("frequent urination extreme thirst blurry vision", "Type 2 Diabetes Suspected"),
            ("high fever body ache joint pain rash", "Dengue/Vector-Borne Suspected"),
            ("cough cold mild fever throat pain", "Viral Flu/Cold")
        ]
        df = pd.DataFrame(data * 10, columns=["Symptoms", "Diagnosis"])
        
    # Train Model
    X_train = vectorizer.fit_transform(df['Symptoms'])
    y_train = df['Diagnosis']
    
    clf.fit(X_train, y_train)
    print(f"[{datetime.now()}] AI ENGINE: Model Trained on {len(df)} records. Ready for Predictions.")

def analyze_patient_trend(records):
    """ 
    Temporal Sequential Diagnostic Reasoning:
    1. Sorts records by visit date (oldest first)
    2. Calculates day intervals between visits
    3. Builds sequential symptom progression (Fever Day1 → Headache Day2 → Vomit Day3)
    4. Combines all symptoms for ML prediction
    5. Returns timeline for the Doctor Dashboard to display
    """
    if not records:
        return None, "No records.", []
    
    from collections import Counter
    
    # Step 1: Sort by recorded_at (oldest → newest) for proper temporal order
    sorted_records = sorted(records, key=lambda r: r['recorded_at'])
    
    # Step 2: Build temporal timeline with intervals
    symptom_timeline = []
    first_visit_date = sorted_records[0]['recorded_at']
    
    for i, r in enumerate(sorted_records):
        visit_date = r['recorded_at']
        day_offset = (visit_date - first_visit_date).days
        
        # Interval since previous visit
        if i == 0:
            interval_label = "Day 1"
        else:
            prev_date = sorted_records[i-1]['recorded_at']
            gap_days = (visit_date - prev_date).days
            interval_label = f"Day {day_offset + 1} (+{gap_days}d gap)"
        
        symptoms_clean = r['symptoms'].strip()
        symptom_timeline.append({
            "day": day_offset + 1,
            "date": visit_date.strftime("%d/%m/%Y"),
            "interval": interval_label,
            "symptoms": symptoms_clean
        })
    
    # Step 3: Collect ALL unique symptoms across all visits for ML prediction
    all_symptom_words = set()
    symptom_visit_counts = Counter()
    
    for r in sorted_records:
        words = [w.strip() for w in r['symptoms'].lower().replace(',', ' ').split() if len(w.strip()) > 2]
        all_symptom_words.update(words)
        for w in words:
            symptom_visit_counts[w] += 1
    
    # Step 4: Combined symptom string for ML (aggregate of all visits)
    combined_symptoms = " ".join(sorted(all_symptom_words))
    
    # Step 5: Build temporal progression summary for the "reason" field
    progression_labels = [t['symptoms'] for t in symptom_timeline]
    total_span = (sorted_records[-1]['recorded_at'] - first_visit_date).days
    
    # Step 6: Detect persistent symptoms (recurring across visits)
    persistent = [sym for sym, cnt in symptom_visit_counts.items() if cnt >= 2 and len(sym) > 4]
    
    alert = "No persistent patterns detected."
    if persistent:
        top = persistent[:3]
        alert = f"Persistent Condition: '{', '.join(top)}' recurring in multiple visits."
    
    return combined_symptoms, alert, symptom_timeline

@app.route('/ai/analyze_patient/<abha_id>', methods=['GET'])
def analyze_patient(abha_id):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # 1. Fetch Patient ID
            cursor.execute("SELECT id FROM patients WHERE abha_id = %s", (abha_id,))
            patient = cursor.fetchone()
            if not patient:
                return jsonify({"error": "Patient not found in system."}), 404
            
            # 2. Fetch Medical Records (History) - Fetch all ordered by newest
            cursor.execute("SELECT symptoms, recorded_at FROM medical_records WHERE patient_id = %s ORDER BY recorded_at DESC", (patient['id'],))
            records = cursor.fetchall()
            
            if not records:
                return jsonify({
                    "prediction": "No Baseline", 
                    "reason": "No previous medical history found.", 
                    "alert": "Monitor vitals to establish baseline."
                })

            # 3. Apply Temporal Trend Logic
            combined_symptoms, alert, symptom_timeline = analyze_patient_trend(records)
            
            # 4. Predict using ML Model
            X_input = vectorizer.transform([combined_symptoms])
            prediction = clf.predict(X_input)[0]
            
            # 4b. Get Confidence Score + Top 3 Differentials
            proba = clf.predict_proba(X_input)[0]
            classes = clf.classes_
            
            # Sort by probability descending
            top_indices = proba.argsort()[::-1][:10]
            differentials = [
                {
                    "disease": classes[i].strip(),
                    "confidence": round(float(proba[i]) * 100, 1)
                }
                for i in top_indices if proba[i] > 0
            ]
            
            # Primary confidence
            top_confidence = round(float(proba[top_indices[0]]) * 100, 1)
            
            # Generate reasoning dynamically based on length of records and keywords
            feature_keywords = [w for w in combined_symptoms.split() if len(w) > 4][:3]
            reason = f"Based on history of: {', '.join(feature_keywords)}..." if feature_keywords else f"Analyzed {len(records)} total visits."
            
            return jsonify({
                "prediction": prediction,
                "confidence": top_confidence,
                "differentials": differentials,
                "visit_count": len(records),
                "timeline": symptom_timeline,
                "reason": reason,
                "alert": alert,
                "disclaimer": "This is an AI-assisted analysis based on recorded symptoms. Not a substitute for professional medical consultation."
            })
            
    except Exception as e:
        print(f"Error analyzing patient: {e}")
        return jsonify({"error": "AI Processing Failure"}), 500
    finally:
        conn.close()

def run_outbreak_scanner():
    """ Runs every 10 seconds to scan the global MySQL database for outbreaks (72-hour window) """
    with app.app_context():
        print(f"[{datetime.now()}] AI OUTBREAK SCANNER: Analyzing Global Heatmap...")
        try:
            conn = get_db_connection()
            with conn.cursor() as cursor:
                # 1. Fetch all symptoms from the last 72 hours
                seventy_two_hours_ago = datetime.now() - timedelta(hours=72)
                cursor.execute("SELECT symptoms FROM medical_records WHERE recorded_at >= %s", (seventy_two_hours_ago,))
                records = cursor.fetchall()
                
                # 2. Tokenize and count infectious keywords
                disease_counts = {disease: 0 for disease in INFECTIOUS_DISEASES}
                for r in records:
                    symptoms_text = r['symptoms'].lower()
                    for disease in INFECTIOUS_DISEASES:
                        if disease in symptoms_text:
                            disease_counts[disease] += 1
                            
                # 3. Check threshold (>5 cases in 72 hours)
                for disease, count in disease_counts.items():
                    if count > 5:
                        # Check if we already alerted in the last 24h
                        cursor.execute("SELECT id FROM alerts WHERE disease_name = %s AND created_at >= %s", 
                                       (disease.upper(), datetime.now() - timedelta(hours=24)))
                        if not cursor.fetchone():
                            # Generate visual alert for frontend
                            print(f"🚨🚨 CRITICAL OUTBREAK: {disease.upper()} ({count} cases in 72H) 🚨🚨")
                            cursor.execute(
                                "INSERT INTO alerts (disease_name, case_count, severity_level, created_at) VALUES (%s, %s, %s, %s)",
                                (disease.upper(), count, "CRITICAL", datetime.now())
                            )
                            conn.commit()
                            
        except Exception as e:
            print("Scanner Error:", e)
        finally:
            if 'conn' in locals():
                conn.close()

def start_background_jobs():
    schedule.every(10).seconds.do(run_outbreak_scanner)
    while True:
        schedule.run_pending()
        time.sleep(1)

if __name__ == '__main__':
    # Initialize Core ML First
    train_model()
    
    # Start the Outbreak Scanner in a background thread
    threading.Thread(target=start_background_jobs, daemon=True).start()
    
    print("🧠 MEDIQ PYTHON AI ENGINE STARTED ON PORT 5000")
    app.run(host='0.0.0.0', port=5000)
