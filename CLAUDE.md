# Inferno Agents

## Amaç
Eray'ın Chief of Staff istihbarat organizasyonu: her biri kendi alanında uzman 14 yapay zeka temsilcisi. Temsilciler henüz kurulmadı (hepsi "NOT CREATED").
Bu klasördeki proje, organizasyonun 3D Dante's Inferno görselleştirmesi. Sonraki adım temsilcilerin kendisini kurmak. İleride aynı temsilciler için Bram Stoker'ın Dracula şatosu da istenecek.

## Organizasyon (kaynak: src/data.js)
Akış: üyeler → grup başkanı → JANUS → ERAY. ERAY temsilci değil, sadece alıcı. Sadece JANUS, ERAY'e raporlar.
- 12 JANUS — Chief Intelligence Officer (tek kapı bekçisi, sentez)
- 11 MOMUS — Independent Red Team & Verification (bağımsız denetim, JANUS'a raporlar)
- A · Markets & Economics: 2 MONETA (başkan) — Global Macroeconomics; 3 MERCATOR — Financial Markets Research; 5 BYZANTION — Turkey & Emerging Markets
- B · Global Intelligence: 4 STRATEGOS (başkan) — Geopolitical & Strategic Intelligence; 1 HERMES — Global News Intelligence; 6 EMPOROS — Corporate & Business Intelligence
- C · Knowledge & Research: 7 PROMETHEUS (başkan) — Technology, AI & Science; 8 CLIO — History, Culture & Intellectual Research
- D · Operations & Personal: 9 PRAETOR (başkan) — Executive Operations; 10 PENATES — Personal Intelligence & Lifestyle
- E · Personal Mastery: 13 PEITHO (başkan) — Social Dynamics & Consensual Dating; 14 VIRTUS — Fear, Courage & Personal Psychology

Kural: iletişim, işlem, harcama, sözleşme, ifşa ve önemli değişiklikler için Eray'ın onayı şart. Eray'ın özel yetkisi olmadan asla işlem (trade) yapılmaz.

## Proje
- Abacus.AI'da üretildi, sonra buraya taşındı. Canlı Abacus sürümü: https://388ebc070.abacusai.cloud
- Düz three.js + Vite. GLTFLoader + DRACO, RGBELoader (assets/sky.hdr), gölgeler, bloom, ACES/AgX.
- Tek karakter modeli (assets/emissary_rigged.glb) SkeletonUtils.clone ile 14 kez kopyalanmış; animasyon assets/emissary_walk.glb.
- Çalıştırma: `npm ci` sonra `npm run dev`. Ayrıntılar README.md'de.
- deploy/install.sh ÇALIŞTIRILMAZ (README uyarıyor; makineye özel ve yetkili komutlar içeriyor).

## Asset lisansları
- Dokular ve sky.hdr: Poly Haven, CC0.
- Karakter modeli: Tripo'da üretildi, iskelet ve animasyonlar Meshy'de. Lisansı DOĞRULANMADI.
- Fontlar: Cormorant Garamond ve Inter, SIL OFL 1.1.
- Yeni eklenen her asset'in kaynağı ve lisansı bu dosyaya not edilir.

## Bilinen sorunlar (yapılacaklar)
1. ~1024px genişlikte sağdaki detay paneli ve üstteki "ALL 14 AGENTS · NOT CREATED" etiketi kesiliyor; panel arkadaki başlık yazısıyla üst üste biniyor.
2. Bölge filtresi seçilince başka gruptan açık detay kartı kapanmıyor, kamera o bölgeye gitmiyor.
3. Figürler genel görünümde küçük ve hepsi aynı; etiketler sahneye hakim.
4. Bütün bölgeler aynı terasta. Yapı aşağı inen bir huni değil, kolezyum gibi. Ortadaki kalın sütunlar görüşü kapatıyor.
5. Konsolda bir 503 hatası var.
6. emissary_idle.glb, emissary_run.glb ve assets/reference/botticelli-map-of-hell.jpg projede var ama kullanılmıyor.

## Hedef
- Hiyerarşi mimariye yansısın: Botticelli haritası gibi aşağı inen katmanlar. Üyeler ve başkanlar üst katlarda, MOMUS ayrı bir denetim noktasında, JANUS en dipteki kapıda, ERAY'in alıcı noktası en sonda.
- 14 temsilci ayırt edilebilir olsun: renk, ölçek, aksesuar, fener; idle ve run animasyonları da kullanılsın.
- Her değişiklik ekran görüntüsüyle kontrol edilsin. Hedef Abacus sürümünü geçmek.

## Eray ile çalışma tarzı
- Türkçe yaz; doğal, kısa paragraflar, ne akademik ne laubali.
- Emin olmadığın şeyi uydurma, "bilmiyorum, kontrol edeyim" de; olgusal iddiaları kaynakla doğrula.
- İlk deneme kötüyse dürüstçe söyle.
