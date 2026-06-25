# 🐾 NEKO HQ — Claude CLI için canlı piksel kedi kafesi

Claude CLI (Claude Code) çalışırken her oturumu/ajanı, büyük ve tatlı bir
piksel-art **kedi kafesinde** minik bir kedi olarak gösterir. Soru sorunca /
araçlar çalışınca kediler çalışmaya başlar; sessizlikte uyurlar.

- 🐱 **Ajan kadar kedi** — her Claude oturumu kendi kedisini açar
- 🎨 **Özelleştirilebilir** — kürk renkleri ve isimler `config.json`'dan
- 🏷️ **İsimli kediler** — her masada kedinin adı yazar
- 🚀 **Otomatik açılma** — Claude'u açtığında kafe kendiliğinden açılır
- ☕ **Büyük tatlı kafe** — pencereler, pasta tezgâhı, kedi ağacı, kanban tahtası

Sadece Python standart kütüphanesi. macOS / Linux / Warp.

---

## Hızlı indirme (GitHub)

> Aşağıdaki `KULLANICI` yerine kendi GitHub kullanıcı adını yaz.

**git ile:**
```bash
git clone https://github.com/KULLANICI/neko-hq.git
cd neko-hq
python3 neko_hq.py
```

**curl ile (3 dosya):**
```bash
mkdir neko-hq && cd neko-hq
base=https://raw.githubusercontent.com/KULLANICI/neko-hq/main
curl -fsSLO $base/neko_hq.py && curl -fsSLO $base/office.html && curl -fsSLO $base/engine.js
python3 neko_hq.py
```

---

## Kurulum & çalıştırma

İlk komut her şeyi yapar:

```bash
python3 neko_hq.py
```

1. Claude Code'a hook'ları kurar (`~/.claude/settings.json` — önce `.bak`
   yedeği alır, mevcut ayarlarını bozmaz, idempotent).
2. Yerel köprü sunucusunu başlatır (yalnızca `127.0.0.1`).
3. Tarayıcıda kafeyi açar (örn. `http://127.0.0.1:4317/`).

> Claude Code zaten açıksa hook'ların yüklenmesi için bir kez yeniden başlat
> (ya da Claude içinde `/hooks` ile doğrula).

## Otomatik açılma

Kurulumdan sonra, **her `claude` oturumu başladığında** kafe arka planda
otomatik açılır (SessionStart hook'u `neko_hq.py --ensure` çalıştırır; sunucu
zaten açıksa tekrar açmaz). Yani bir kez `python3 neko_hq.py` çalıştırıp
hook'ları kurman yeterli.

Sadece otomatik açılmayı kurup ön planda sunucu açmadan çıkmak istersen:
```bash
python3 neko_hq.py --install
```

## Warp'ta kullanım

1. Bir panede `python3 neko_hq.py` (ya da Claude'u aç, otomatik açılsın).
2. Warp'ta paneli böl, diğer panede `claude` çalıştır.
3. Soru sor / Claude çalışsın — yan ekranda kediler canlanır. Birden çok
   `claude` paneli açarsan her biri ayrı bir kedi olur.

## Özelleştirme — `~/.neko-hq/config.json`

İlk çalıştırmada otomatik oluşur. Düzenleyip kaydet, değişiklik **canlı**
uygulanır (sunucuyu yeniden başlatmana gerek yok):

```jsonc
{
  "office_name": "Benim Kafem",       // üstteki başlık
  "max_cats": 8,                       // en fazla kaç kedi
  "names": ["Pamuk", "Zeytin", ...],  // kedilere sırayla verilen isimler
  "furs": [ { "F": "#f0a64b", ... } ] // kürk paletleri (sırayla atanır)
}
```

Bir kürk paleti alanları: `F` ana renk, `d` gölge, `l` ışık, `B` göğüs/burun
bölgesi (açık), `I` kulak içi (pembe), `N` burun, `iris` göz rengi, `s` tekir
çizgisi rengi (`null` = çizgisiz). Yeni kedi açıldıkça sıradaki isim/kürk
atanır; listeler biterse baştan döner.

## Seçenekler

```bash
python3 neko_hq.py                 # kur + başlat + tarayıcıyı aç
python3 neko_hq.py --install       # sadece hook'ları kur (oto-açılma)
python3 neko_hq.py --serve         # sadece sunucu (hook kurmadan)
python3 neko_hq.py --no-open       # tarayıcıyı açma
python3 neko_hq.py --port 4321     # farklı port (varsayılan 4317; doluysa
                                   #   otomatik sonraki 12 portu dener)
python3 neko_hq.py --uninstall     # hook'ları kaldır
```

## Nasıl çalışır

Claude Code'un **hooks** özelliği her olayda (prompt, araç öncesi, bitiş,
oturum başı) küçük bir komut çalıştırır. Aktivite olayları
`~/.neko-hq/activity.log`'a `session_id` ile yazılır; köprü bunu okuyup
`/state` olarak yayınlar. Tarayıcıdaki kafe her oturumu ayrı bir kedi yapar:
o oturumun son aracı kedinin pozunu belirler (yazma / okuma / terminal),
hareket yoksa kedi uyur.

## Sorun giderme

- **Kediler hep uyuyor / kedi yok:** hook'lar yüklenmemiş olabilir. Claude
  içinde `/hooks` ile kontrol et; gerekiyorsa Claude Code'u yeniden başlat.
- **Log akıyor mu:** `tail -f ~/.neko-hq/activity.log`.
- **Bağlantı gri (demo):** sunucu çalışıyor mu, tarayıcı doğru portu mu açtı?
- **Otomatik açılmadı:** `python3 neko_hq.py` betiğini taşıdıysan hook eski
  yolu gösteriyordur; `python3 neko_hq.py --install` ile yeniden kur.
- **Port dolu:** `--port` ile başka port ver.

## Gizlilik

Sunucu yalnızca `127.0.0.1` (localhost) dinler; log ve config bilgisayarında
(`~/.neko-hq/`) kalır. Dışarı veri gönderilmez. Her başlatmada log sıfırlanır.

## Kaldırma

```bash
python3 neko_hq.py --uninstall      # hook'ları temizler (yedek .bak kalır)
rm -rf ~/.neko-hq                    # log + config sil (opsiyonel)
```

## Lisans

MIT — bkz. `LICENSE`.

İlham: PixelHQ, pixel-agents, claude-office gibi projeler.
