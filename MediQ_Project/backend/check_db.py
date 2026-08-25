import pymysql

def check_db_tables():
    conn = pymysql.connect(
        host='localhost', user='root', password='@SayHi_31', db='mediq_db'
    )
    
    try:
        with conn.cursor() as cursor:
            print("=== DATABASE TABLE ROW COUNTS ===")
            
            cursor.execute("SELECT COUNT(*) FROM users")
            print(f"Users table: {cursor.fetchone()[0]} rows")
            
            cursor.execute("SELECT COUNT(*) FROM patients")
            print(f"Patients table: {cursor.fetchone()[0]} rows")
            
            cursor.execute("SELECT COUNT(*) FROM medical_records")
            print(f"Medical Records table: {cursor.fetchone()[0]} rows")
            
            cursor.execute("SELECT COUNT(*) FROM prescriptions")
            print(f"Prescriptions table: {cursor.fetchone()[0]} rows")
            
            cursor.execute("SELECT COUNT(*) FROM medicine_stock")
            print(f"Medicine Stock table: {cursor.fetchone()[0]} rows")
            
            print("=================================")
            
    except Exception as e:
        print(f"Error checking DB: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    check_db_tables()
