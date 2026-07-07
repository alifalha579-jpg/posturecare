"""
PostureCare — seed_doctors.py
Seeds 3 specialist doctors into MongoDB.
Run once: python seed_doctors.py
"""
import os, sys
from datetime import datetime, timezone
from dotenv import load_dotenv
load_dotenv()

from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    print("❌  MONGO_URI not set in .env", file=sys.stderr); sys.exit(1)

DOCTORS = [
    {
        "name":"د. أحمد العمر", "nameEn":"Dr. Ahmed Al-Omar",
        "specialty":"علاج فيزيائي", "specialtyEn":"Physical Therapy",
        "rating":4.9, "reviewCount":218, "experience":12,
        "availability":["Sun","Mon","Tue","Wed","Thu"],
        "hospital":"مستشفى الملك فيصل التخصصي", "hospitalEn":"King Faisal Specialist Hospital",
        "image":"https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face",
        "bio":"متخصص في تأهيل الوضعية والعلاج الفيزيائي مع خبرة 12 عاماً.",
        "bioEn":"Specialist in posture rehabilitation with 12 years of experience.",
        "consultationFee":150, "currency":"USD", "isActive":True,
        "createdAt":datetime.now(tz=timezone.utc),
    },
    {
        "name":"د. سارة الأحمد", "nameEn":"Dr. Sara Al-Ahmad",
        "specialty":"أمراض عظام", "specialtyEn":"Orthopedics",
        "rating":4.8, "reviewCount":194, "experience":9,
        "availability":["Mon","Wed","Thu","Sat"],
        "hospital":"مستشفى الحرس الوطني", "hospitalEn":"National Guard Hospital",
        "image":"https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&fit=crop&crop=face",
        "bio":"طبيبة عظام متخصصة في اضطرابات العمود الفقري.",
        "bioEn":"Orthopedic doctor specializing in spinal disorders and posture diagnosis.",
        "consultationFee":150, "currency":"USD", "isActive":True,
        "createdAt":datetime.now(tz=timezone.utc),
    },
    {
        "name":"د. خالد إبراهيم", "nameEn":"Dr. Khalid Ibrahim",
        "specialty":"إعادة تأهيل", "specialtyEn":"Rehabilitation",
        "rating":4.7, "reviewCount":163, "experience":15,
        "availability":["Sun","Tue","Wed","Fri"],
        "hospital":"مركز الأمل للتأهيل", "hospitalEn":"Al-Amal Rehabilitation Centre",
        "image":"https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop&crop=face",
        "bio":"خبير في إعادة التأهيل الوظيفي والتمارين العلاجية.",
        "bioEn":"Expert in functional rehabilitation and therapeutic exercises.",
        "consultationFee":150, "currency":"USD", "isActive":True,
        "createdAt":datetime.now(tz=timezone.utc),
    },
]

def seed():
    print("⏳ Connecting to MongoDB…")
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        client.admin.command("ping")
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        print(f"❌ Cannot connect: {e}", file=sys.stderr); sys.exit(1)

    db  = client["posturecare"]
    col = db["doctors"]
    col.create_index("nameEn", unique=True)

    ins = skip = 0
    for doc in DOCTORS:
        if col.find_one({"nameEn":doc["nameEn"]}):
            print(f"   ⏭️  Exists: {doc['nameEn']}"); skip+=1
        else:
            col.insert_one(doc)
            print(f"   ✅ Inserted: {doc['nameEn']}"); ins+=1

    print(f"\n🎉 Done — inserted {ins}, skipped {skip}.")
    client.close()

if __name__ == "__main__":
    seed()
