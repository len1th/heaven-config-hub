# Config paylaşma rehberi

1. Bu depoyu forkla.
2. `configs/` klasöründeki örneklerden birini kopyala.
3. Dosya adını küçük harf ve tire kullanarak belirle: `kullanici-profil.json`.
4. Kişisel bilgi, lisans anahtarı, token veya çalıştırılabilir dosya ekleme.
5. `configs/index.json` içine profil kartını ekle.
6. `node scripts/validate-configs.mjs` komutunu çalıştır.
7. Pull request gönder.

Bir config yalnızca Heaven Client ayar JSON'u içermelidir. Dış bağlantı, komut, script ve binary kabul edilmez.
