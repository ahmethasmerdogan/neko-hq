<div align="center">

# 🐾 NEKO HQ

**Claude Code oturumların için canlı piksel-art kedi kafesi — her oturum bir kediye dönüşür; çalışırken yazar, okur ve komut çalıştırır, masa sessizleşince kıvrılıp uyur.**

[![Lisans: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Python 3.7+](https://img.shields.io/badge/python-3.7%2B-blue.svg)
![Platform: macOS · Linux](https://img.shields.io/badge/platform-macOS%20%C2%B7%20Linux-lightgrey.svg)
![Bağımlılık: yok](https://img.shields.io/badge/ba%C4%9F%C4%B1ml%C4%B1l%C4%B1k-yaln%C4%B1zca%20stdlib-brightgreen.svg)

[English](README.md) · **Türkçe**

</div>

---

## Bu nedir?

NEKO HQ, [Claude Code](https://claude.com/claude-code) CLI'yi çalışırken izleyebileceğin sıcacık, animasyonlu bir piksel-art kedi kafesine dönüştürür.

Her Claude oturumu bir ajandır ve her ajan, kendi küçük masasında bir kedidir. Bir soru sorduğunda ya da Claude bir araç çalıştırdığında ilgili kedi canlanır — dizüstünde yazar, kitaba dalar ya da terminalde tıkırdatır. Bir şey olmadığında kediler uyur. Aynı anda birkaç `claude` oturumu açarsan kafe, her biri için bir kediyle — isim etiketi dahil — dolar.

Arka planda kasıtlı olarak minik: tek bir Python betiği (yalnızca standart kütüphane) Claude Code hook'larını kurar, `127.0.0.1` üzerinde küçük bir yerel köprü çalıştırır ve kafeyi HTML5 canvas üzerinde çizen bir tarayıcı sayfası sunar.

## Özellikler

- 🐱 **Ajan kadar kedi** — her Claude oturumu kendi masasında, isimli kedisini açar.
- 🎬 **Canlı aktivite** — kediler, Claude'un az önce kullandığı araca göre yazar, okur veya terminal işletir; boştayken uyur.
- 🎨 **Özelleştirilebilir** — kedi isimleri ve kürk paletleri `~/.neko-hq/config.json`'da durur ve canlı yenilenir; yeniden başlatmak gerekmez.
- 🚀 **Otomatik açılma** — bir kez kurulduktan sonra kafe, her `claude` oturumu başladığında arka planda kendiliğinden açılır.
- ☕ **Büyük, tatlı bir sahne** — güneşli pencereler, espresso makineli pasta tezgâhı, kedi ağacı, kara tahta, flama ve halı.
- 🔒 **Yerel & gizli** — köprü yalnızca `127.0.0.1` dinler; log ve config `~/.neko-hq/` içinde kalır, hiçbir şey bilgisayarından çıkmaz.
- 🪶 **Sıfır bağımlılık** — saf Python standart kütüphanesi. macOS, Linux ve Warp'ta çalışır.

## Gereksinimler

- Python 3.7+ (yalnızca standart kütüphane — `pip install` gerekmez)
- [Claude Code](https://claude.com/claude-code) CLI
- macOS veya Linux ([Warp](https://www.warp.dev/)'ta bölünmüş panelle birlikte harika çalışır)

## Kurulum & çalıştırma

İlk komut her şeyi yapar:

```bash
git clone https://github.com/ahmethasmerdogan/neko-hq.git
cd neko-hq
python3 neko_hq.py
```

Bu tek çalıştırma şunları yapar:

1. Claude Code hook'larını `~/.claude/settings.json`'a kurar (önce `.bak` yedeği alır, idempotenttir ve mevcut ayarlarını bozmaz).
2. Yerel köprü sunucusunu başlatır (yalnızca `127.0.0.1`'e bağlı).
3. Kafeyi tarayıcında açar, örn. `http://127.0.0.1:4317/`.

> Claude Code zaten açıksa hook'ların yüklenmesi için bir kez yeniden başlat (ya da Claude içinde `/hooks` ile doğrula).

Klonlamadan yalnızca çalışma dosyalarını almak ister misin? Aşağıdaki üç dosya yeterli:

```bash
mkdir neko-hq && cd neko-hq
base=https://raw.githubusercontent.com/ahmethasmerdogan/neko-hq/main
curl -fsSLO $base/neko_hq.py && curl -fsSLO $base/office.html && curl -fsSLO $base/engine.js
python3 neko_hq.py
```

## Her oturumda otomatik açılma

İlk kurulumdan sonra kafe, **her `claude` oturumu başladığında** otomatik açılır. `SessionStart` hook'u `neko_hq.py --ensure` çalıştırır; sunucu zaten açık değilse onu sessizce arka planda başlatır (açıksa hiçbir şey yapmaz). Yani her şeyi bağlamak için yalnızca bir kez `python3 neko_hq.py` çalıştırman yeterli.

Sadece hook'ları kurup (otomatik açılmayı ayarlayıp) ön planda sunucu açmadan çıkmak istersen:

```bash
python3 neko_hq.py --install
```

## Warp'ta kullanım

1. Bir panede `python3 neko_hq.py` çalıştır (ya da Claude'u aç, otomatik açılsın).
2. Paneli böl ve diğer tarafta `claude` çalıştır.
3. Soru sor ya da Claude çalışsın — yan ekranda kediler canlanır. Birden çok `claude` paneli açarsan her biri ayrı bir kedi olur.

## Özelleştirme — `~/.neko-hq/config.json`

Bu dosya ilk çalıştırmada oluşturulur. Düzenleyip kaydet, değişiklik **canlı** uygulanır (sunucuyu yeniden başlatmana gerek yok):

```jsonc
{
  "office_name": "Benim Kafem",       // üstteki başlık
  "max_cats": 8,                       // en fazla kaç kedi
  "names": ["Pamuk", "Zeytin", ...],  // kedilere sırayla verilen isimler
  "furs": [ { "F": "#f0a64b", ... } ] // kürk paletleri (sırayla atanır)
}
```

Bir kürk paletinin alanları: `F` ana renk, `d` gölge, `l` ışık, `B` göğüs/karın (açık), `I` kulak içi (pembe), `N` burun, `iris` göz rengi, `s` tekir çizgisi rengi (`null` = çizgisiz). Yeni kedi açıldıkça sıradaki isim ve kürk atanır; liste biterse baştan döner.

> Varsayılan yapılandırmanın bir kopyası, referans olması için depoda [`config.json`](config.json) olarak bulunur. Uygulamanın gerçekten okuduğu canlı config ise `~/.neko-hq/config.json`'dadır.

## Seçenekler

```bash
python3 neko_hq.py                 # kur + başlat + tarayıcıyı aç
python3 neko_hq.py --install       # sadece hook'ları kur (oto-açılma)
python3 neko_hq.py --serve         # sadece sunucu (hook kurmadan)
python3 neko_hq.py --no-open       # tarayıcıyı açma
python3 neko_hq.py --port 4321     # farklı port (varsayılan 4317; doluysa
                                   #   otomatik olarak sonraki 12 portu dener)
python3 neko_hq.py --uninstall     # hook'ları kaldır
```

## Nasıl çalışır

Claude Code'un **hooks** özelliği her olayda (prompt gönderimi, araç öncesi, bitiş, oturum başı) küçük bir komut çalıştırır. NEKO HQ'nun hook'ları her aktivite olayını — `session_id` etiketiyle — `~/.neko-hq/activity.log`'a ekler. Yerel köprü bu logu okuyup `/state` olarak JSON yayınlar.

Tarayıcındaki kafe sayfası `/state`'i yoklar ve her oturumu ayrı bir kedi yapar: o oturumun en son aracı kedinin pozunu belirler (yazma, okuma ya da terminal), yakın zamanda hareket yoksa kedi uyur. Tarayıcı köprüye ulaşamazsa sayfa, kendi kendine yeten bir demo animasyonuna düşer (gri bağlantı noktasıyla gösterilir).

Hareketli parçalar:

| Dosya | Rolü |
| --- | --- |
| `neko_hq.py` | Hook kurulumu, yerel `127.0.0.1` köprü sunucusu ve aktivite-log ayrıştırıcı. |
| `engine.js` | Kafeyi ve her kediyi çizen piksel-art render motoru (`NEKO.start(canvas, overlay, getState)`). |
| `office.html` | Tarayıcı sayfası: `/state`'i yoklar, bağlantı/aktivite durum çubuğunu gösterir ve canvas'ı barındırır. |
| `config.json` | Varsayılan isimlerin ve kürk paletlerinin referans kopyası. |

## Gizlilik

Sunucu yalnızca `127.0.0.1` (localhost) dinler; log ve config bilgisayarında (`~/.neko-hq/`) kalır. Dışarı veri gönderilmez. Aktivite logu her başlatmada sıfırlanır, böylece her oturum tertemiz bir kafeyle başlar.

## Sorun giderme

- **Kediler hep uyuyor / kedi yok:** hook'lar yüklenmemiş olabilir. Claude içinde `/hooks` ile kontrol et; gerekiyorsa Claude Code'u yeniden başlat.
- **Log akıyor mu?** `tail -f ~/.neko-hq/activity.log`.
- **Gri bağlantı noktası (demo modu):** sunucu çalışıyor mu, tarayıcı doğru portu mu açtı?
- **Otomatik açılmadı:** `neko_hq.py`'yi taşıdıysan hook eski yolu gösteriyordur; `python3 neko_hq.py --install` ile yeniden kur.
- **Port dolu:** `--port` ile başka bir port ver.

## Kaldırma

```bash
python3 neko_hq.py --uninstall      # hook'ları temizler (.bak yedeği kalır)
rm -rf ~/.neko-hq                    # log + config sil (opsiyonel)
```

## Lisans

MIT — bkz. [LICENSE](LICENSE).

PixelHQ, pixel-agents ve claude-office gibi projelerden ilham alınmıştır.

---

<div align="center">

[Claude Code](https://claude.com/claude-code) ile yapıldı.

</div>
