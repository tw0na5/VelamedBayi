# Velamed veritabanı yedeği (yerel). Tüm public tabloları JSON olarak Belgeler\VelamedYedek\<tarih> klasörüne yazar.
# Kişisel veri içerir: repoya EKLENMEZ. Gereken: Supabase CLI + SUPABASE_ACCESS_TOKEN (kullanıcı ortam değişkeni).
# Kullanım: powershell -ExecutionPolicy Bypass -File tools\yedek.ps1
$ErrorActionPreference='Continue'
$env:Path=[Environment]::GetEnvironmentVariable('Path','User')+';'+$env:Path
$env:SUPABASE_ACCESS_TOKEN=[Environment]::GetEnvironmentVariable('SUPABASE_ACCESS_TOKEN','User')
$hedef=Join-Path ([Environment]::GetFolderPath('MyDocuments')) ("VelamedYedek\"+(Get-Date -Format 'yyyy-MM-dd_HHmm'))
New-Item -ItemType Directory -Force $hedef | Out-Null
$tablolar=@('iller','kurumlar','kisiler','faaliyetler','faaliyet_kisileri','cihazlar','cihaz_hareketleri','stok_kalemleri','stok_hareketleri','isler','trello_ham')
$ozet=@()
foreach($t in $tablolar){
  $sayfa=0; $hepsi=@()
  do {
    $j=supabase db query --remote --read-only "select coalesce(json_agg(x),'[]'::json) v from (select * from public.$t order by 1 limit 1000 offset $($sayfa*1000)) x" 2>$null | ConvertFrom-Json
    $p=@($j.rows[0].v); if($p.Count -eq 1 -and $null -eq $p[0]){$p=@()}
    $hepsi+=$p; $sayfa++
  } while($p.Count -eq 1000)
  [IO.File]::WriteAllText((Join-Path $hedef "$t.json"),($hepsi|ConvertTo-Json -Depth 20 -Compress),[Text.UTF8Encoding]::new($false))
  $ozet+="$t`t$($hepsi.Count)"
}
$ozet | Set-Content -Encoding utf8 (Join-Path $hedef 'ozet.txt')
"Yedek: $hedef"; $ozet
# Eski yedekler: 30'dan fazlaysa en eskileri sil (yalnız bu klasörde)
$kok=Split-Path $hedef; Get-ChildItem $kok -Directory | Sort-Object Name -Descending | Select-Object -Skip 30 | Remove-Item -Recurse -Force
