import whisper
import os

# Modeli yükle
print("AI Modeli yükleniyor...")
model = whisper.load_model("base")

def format_time(seconds):
    """Saniyeyi [mm:ss.xx] formatına çevirir"""
    minutes = int(seconds // 60)
    secs = seconds % 60
    return f"[{minutes:02d}:{secs:05.2f}]"

sarkilar = [f for f in os.listdir('.') if f.endswith('.mp3')]

for sarki in sarkilar:
    print(f"--- {sarki} senkronize ediliyor... ---")
    
    # verbose=False terminalin temiz kalmasını sağlar
    result = model.transcribe(sarki, language="tr", verbose=False)
    
    dosya_adi = os.path.splitext(sarki)[0] + ".txt" # Uzantıyı yine .txt yapıyoruz uygulama okusun diye
    
    with open(dosya_adi, "w", encoding="utf-8") as f:
        for segment in result['segments']:
            start = format_time(segment['start'])
            text = segment['text'].strip()
            f.write(f"{start} {text}\n")
    
    print(f"Tamamlandı: {dosya_adi}")

print("\nİşlem bitti! Artık her satırın başında [00:12.30] gibi süreler var.")