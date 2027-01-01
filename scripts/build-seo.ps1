param(
  [string]$BaseUrl = "https://theonesafety.vercel.app",
  [string]$LiveSnapshotPath = ""
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$defaultDbPath = Join-Path $root "data\default-db.json"
$indexPath = Join-Path $root "public\index.html"
$coursesDir = Join-Path $root "public\courses"
$sitemapPath = Join-Path $root "public\sitemap.xml"

if (-not (Test-Path $coursesDir)) {
  New-Item -ItemType Directory -Path $coursesDir -Force | Out-Null
}

$defaultDb = Get-Content -Raw -Encoding UTF8 $defaultDbPath | ConvertFrom-Json
$liveData = $null
if ($LiveSnapshotPath -and (Test-Path $LiveSnapshotPath)) {
  $snap = Get-Content -Raw -Encoding UTF8 $LiveSnapshotPath | ConvertFrom-Json
  if ($snap.ok -and $snap.data) { $liveData = $snap.data }
}

function Pick-Array($liveArr, $fallbackArr) {
  if ($liveArr -and $liveArr.Count -gt 0) { return $liveArr }
  return $fallbackArr
}

$settings = if ($liveData -and $liveData.siteSettings) { $liveData.siteSettings } else { $defaultDb.siteSettings }
$courses = (Pick-Array $liveData.courses $defaultDb.courses) | Where-Object { $_.active -ne $false }
$categories = Pick-Array $liveData.categories $defaultDb.categories
$schedules = Pick-Array $liveData.schedules $defaultDb.schedules
$instructors = (Pick-Array $liveData.instructors $defaultDb.instructors) | Where-Object { $_.active -ne $false }
$licenses = Pick-Array $liveData.siteSettings.licenses $defaultDb.siteSettings.licenses

$slugMap = @{
  "crs-jorpor-sup"      = "jorpor-supervisor"
  "crs-jorpor-mgmt"     = "jorpor-management"
  "crs-kpo"             = "safety-committee-kpo"
  "crs-jorpor-tech"     = "jorpor-technical"
  "crs-jorpor-tech-adv" = "jorpor-technical-advanced"
  "crs-wah-basic"       = "working-at-height"
  "crs-irata"           = "irata-rope-access"
  "crs-scaffold"        = "scaffolding-safety"
  "crs-confined"        = "confined-space-4-roles"
  "crs-fire"            = "basic-firefighting-evacuation"
  "crs-electric"        = "electrical-safety"
  "crs-crane"           = "crane-safety-4-roles"
  "crs-forklift"        = "forklift-safety"
  "crs-boiler"          = "boiler-operator-safety"
  "crs-chem-firstaid"   = "hazardous-chemicals-first-aid"
  "crs-newemp"          = "new-employee-safety-6hr"
}

function Get-CourseSlug($course) {
  if ($slugMap.ContainsKey($course.id)) { return $slugMap[$course.id] }
  $raw = ([string]($course.slug, $course.code, $course.id | Where-Object { $_ } | Select-Object -First 1)).ToLower()
  $clean = ($raw -replace '[^a-z0-9-]+', '-').Trim('-')
  if ($clean) { return $clean }
  return "course"
}

function Get-CourseCoverFile($course) {
  $text = "$($course.code) $($course.title)"
  if ($course.categoryId -eq "cat-height" -or $text -match 'สูง|IRATA|โรย|นั่งร้าน|Height|Scaffold') {
    return "training-height.jpg"
  }
  if ($course.categoryId -eq "cat-confined" -or $course.categoryId -eq "cat-electrical" -or $text -match 'ไฟ|เพลิง|ดับเพลิง|เครน|Forklift|โฟล์คลิฟ|อับอากาศ|หม้อ|Boiler|ไฟฟ้า') {
    return "training-fire.jpg"
  }
  return "training-classroom.jpg"
}

function Esc([object]$val) {
  if ($null -eq $val) { return "" }
  return [System.Net.WebUtility]::HtmlEncode([string]$val)
}

function Write-Utf8NoBom([string]$path, [string]$content) {
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
}

$phone = if ($settings.primaryPhone) { $settings.primaryPhone } else { "080-746-3999" }
$telDigits = "+66" + (($phone -replace '[^0-9]', '').TrimStart('0'))
$email = if ($settings.email) { $settings.email } else { "theonesafetytraining@gmail.com" }
$lineId = if ($settings.lineId) { $settings.lineId } else { "@theonesafety" }
$lineUrl = if ($settings.lineUrl) { $settings.lineUrl } else { "https://lin.ee/yveIJSZ" }
$fbUrl = if ($settings.facebookUrl) { $settings.facebookUrl } else { "https://www.facebook.com/share/19xTabPrc2/?mibextid=wwXIf" }
$address = if ($settings.address) { $settings.address } else { "44 หมู่ที่ 2 ตำบลหัวนา อำเภอเมืองหนองบัวลำภู จังหวัดหนองบัวลำภู 39000" }
$todayIso = (Get-Date).ToString("yyyy-MM-dd")

$orgSchemaObj = [ordered]@{
  "@type"       = "EducationalOrganization"
  "@id"         = "$BaseUrl/#organization"
  "name"        = "THE ONE — SAFETY TRAINING"
  "alternateName" = "The One Safety Training"
  "url"         = "$BaseUrl/"
  "logo"        = "$BaseUrl/assets/the-one-logo.jpg"
  "image"       = "$BaseUrl/assets/training-classroom.jpg"
  "description" = "ศูนย์ฝึกอบรมความปลอดภัยในการทำงาน ครบวงจรตามกฎหมายและมาตรฐานสากล ISO 9001:2015 ใบอนุญาต จป.หัวหน้างาน 1301-03-2569-0154 และ จป.บริหาร 1302-03-2569-0148"
  "telephone"   = $telDigits
  "email"       = $email
  "sameAs"      = @($fbUrl, $lineUrl)
  "address"     = [ordered]@{
    "@type"           = "PostalAddress"
    "streetAddress"   = $address
    "addressLocality" = "เมืองหนองบัวลำภู"
    "addressRegion"   = "หนองบัวลำภู"
    "postalCode"      = "39000"
    "addressCountry"  = "TH"
  }
  "hasCredential" = @(
    foreach ($lic in $licenses) {
      [ordered]@{
        "@type" = "EducationalOccupationalCredential"
        "name"  = "$($lic.label) $($lic.number)"
        "recognizedBy" = [ordered]@{
          "@type" = "Organization"
          "name"  = if ($lic.issuer) { $lic.issuer } else { "กรมสวัสดิการและคุ้มครองแรงงาน" }
        }
      }
    }
  )
}

$itemListElements = @()
$idx = 1
foreach ($c in $courses) {
  $slug = Get-CourseSlug $c
  $courseUrl = "$BaseUrl/courses/$slug.html"
  $itemListElements += [ordered]@{
    "@type"    = "ListItem"
    "position" = $idx
    "url"      = $courseUrl
    "name"     = $c.title
  }
  $idx++
}

$homeSchemaObj = [ordered]@{
  "@context" = "https://schema.org"
  "@graph"   = @(
    $orgSchemaObj,
    [ordered]@{
      "@type"       = "WebSite"
      "@id"         = "$BaseUrl/#website"
      "url"         = "$BaseUrl/"
      "name"        = "THE ONE — SAFETY TRAINING"
      "inLanguage"  = "th-TH"
      "publisher"   = [ordered]@{ "@id" = "$BaseUrl/#organization" }
    },
    [ordered]@{
      "@type"           = "ItemList"
      "name"            = "หลักสูตรอบรมความปลอดภัยในการทำงาน THE ONE SAFETY"
      "numberOfItems"   = $itemListElements.Count
      "itemListElement" = $itemListElements
    }
  )
}
$homeSchemaJson = ($homeSchemaObj | ConvertTo-Json -Depth 10 -Compress)

# Static crawlable fallbacks inside index.html
$staticLicensesHtml = ($licenses | ForEach-Object {
  @"
              <div class="license-plaque">
                <span class="license-plaque-dot" aria-hidden="true"></span>
                <div class="license-plaque-body">
                  <span class="license-plaque-label">$(Esc $_.label)</span>
                  <strong class="license-plaque-number">$(Esc $_.number)</strong>
                </div>
              </div>
"@
}) -join "`n"

$staticCoursesHtml = ($courses | ForEach-Object {
  $c = $_
  $slug = Get-CourseSlug $c
  $cat = $categories | Where-Object { $_.id -eq $c.categoryId } | Select-Object -First 1
  $catName = if ($cat) { $cat.name } else { "หลักสูตรความปลอดภัย" }
  @"
          <article class="course-card">
            <div class="course-card-body">
              <div class="course-card-top">
                <div class="course-headband-left">
                  <span class="course-code-pill">$(Esc $c.code)</span>
                  <span class="course-cat-label">$(Esc $catName)</span>
                </div>
              </div>
              <h3 class="course-card-title"><a class="course-card-title-link" href="courses/$slug.html">$(Esc $c.title)</a></h3>
              <p class="course-card-summary">$(Esc $c.summary)</p>
              <div class="course-card-footer">
                <div class="course-meta-inline">
                  <div class="course-meta-pill"><span>ระยะเวลา</span><strong>$(Esc $c.duration)</strong></div>
                  <div class="course-meta-pill"><span data-i18n="courses.publicFeeLabel">ค่าอบรม Public</span><strong><a href="$(Esc $lineUrl)" target="_blank" rel="noopener noreferrer" class="course-price-line-link" data-i18n="courses.contactPrice">ติดต่อสอบถามราคา</a></strong></div>
                </div>
                <div class="course-card-actions">
                  <a class="btn btn-outline btn-sm" href="courses/$slug.html">รายละเอียดหลักสูตร</a>
                  <a class="btn btn-accent btn-sm" href="?register=$(Esc $c.id)">สมัครอบรม</a>
                </div>
              </div>
            </div>
          </article>
"@
}) -join "`n"

$rowIdx = 0
$staticSchedulesHtml = ($schedules | Sort-Object startDate | Select-Object -First 8 | ForEach-Object {
  $rowIdx += 1
  $sch = $_
  $c = $courses | Where-Object { $_.id -eq $sch.courseId } | Select-Object -First 1
  $slug = if ($c) { Get-CourseSlug $c } else { "" }
  $cTitle = if ($c) { $c.title } else { "หลักสูตรอบรมความปลอดภัย" }
  $dur = if ($c) { $c.duration } else { "-" }
  $fmt = if ($sch.format) { $sch.format } else { "Public" }
  @"
              <tr>
                <td>$rowIdx</td>
                <td>$(if ($slug) { "<a href=`"courses/$slug.html`" class=`"table-course-link`"><strong>$(Esc $cTitle)</strong></a>" } else { Esc $cTitle })</td>
                <td>$(Esc $dur)</td>
                <td><strong>$(Esc $sch.startDate) - $(Esc $sch.endDate)</strong><br><small>$(Esc $sch.timeRange)</small></td>
                <td><span class="table-format-pill">$(Esc $fmt)</span></td>
                <td>$(Esc $sch.province)<br><small>$(Esc $sch.location)</small></td>
                <td>เปิดรับสมัคร</td>
                <td><a class="btn btn-accent btn-sm" href="?register=$(Esc $sch.courseId)">จองรอบอบรม</a></td>
              </tr>
"@
}) -join "`n"

$indexHtml = Get-Content -Raw -Encoding UTF8 $indexPath
$indexHtml = [regex]::Replace($indexHtml, '(?s)<!-- SEO-SCHEMA:START -->.*?<!-- SEO-SCHEMA:END -->', "<!-- SEO-SCHEMA:START -->`n  <script type=`"application/ld+json`">$homeSchemaJson</script>`n  <!-- SEO-SCHEMA:END -->")
$indexHtml = [regex]::Replace($indexHtml, '(?s)<!-- STATIC-LICENSES:START -->.*?<!-- STATIC-LICENSES:END -->', "<!-- STATIC-LICENSES:START -->`n$staticLicensesHtml`n              <!-- STATIC-LICENSES:END -->")
$indexHtml = [regex]::Replace($indexHtml, '(?s)<!-- STATIC-COURSES:START -->.*?<!-- STATIC-COURSES:END -->', "<!-- STATIC-COURSES:START -->`n$staticCoursesHtml`n          <!-- STATIC-COURSES:END -->")
$indexHtml = [regex]::Replace($indexHtml, '(?s)<!-- STATIC-SCHEDULES:START -->.*?<!-- STATIC-SCHEDULES:END -->', "<!-- STATIC-SCHEDULES:START -->`n$staticSchedulesHtml`n            <!-- STATIC-SCHEDULES:END -->")
Write-Utf8NoBom $indexPath $indexHtml

$coursesPagePath = Join-Path $root "public\courses.html"
if (Test-Path $coursesPagePath) {
  $coursesPageHtml = Get-Content -Raw -Encoding UTF8 $coursesPagePath
  $coursesPageHtml = [regex]::Replace($coursesPageHtml, '(?s)<!-- STATIC-COURSES:START -->.*?<!-- STATIC-COURSES:END -->', "<!-- STATIC-COURSES:START -->`n$staticCoursesHtml`n            <!-- STATIC-COURSES:END -->")
  Write-Utf8NoBom $coursesPagePath $coursesPageHtml
}

$schedulePagePath = Join-Path $root "public\schedule.html"
if (Test-Path $schedulePagePath) {
  $schedulePageHtml = Get-Content -Raw -Encoding UTF8 $schedulePagePath
  $schedulePageHtml = [regex]::Replace($schedulePageHtml, '(?s)<!-- STATIC-SCHEDULES:START -->.*?<!-- STATIC-SCHEDULES:END -->', "<!-- STATIC-SCHEDULES:START -->`n$staticSchedulesHtml`n              <!-- STATIC-SCHEDULES:END -->")
  Write-Utf8NoBom $schedulePagePath $schedulePageHtml
}

# Generate individual static HTML page for every course
$licenseBadgesHtml = ($licenses | ForEach-Object {
  "<span class=`"license-plaque`"><span class=`"license-plaque-dot`" aria-hidden=`"true`"></span><span class=`"license-plaque-body`"><span class=`"license-plaque-label`">$(Esc $_.label)</span> <strong class=`"license-plaque-number`">$(Esc $_.number)</strong></span></span>"
}) -join "`n        "

$sitemapUrls = @(
  [ordered]@{ loc = "$BaseUrl/"; lastmod = $todayIso; changefreq = "weekly"; priority = "1.0" },
  [ordered]@{ loc = "$BaseUrl/courses/"; lastmod = $todayIso; changefreq = "weekly"; priority = "0.9" }
)

foreach ($c in $courses) {
  $slug = Get-CourseSlug $c
  $pageUrl = "$BaseUrl/courses/$slug.html"
  $sitemapUrls += [ordered]@{ loc = $pageUrl; lastmod = $todayIso; changefreq = "monthly"; priority = "0.85" }

  $coverFile = Get-CourseCoverFile $c
  $ogImage = "$BaseUrl/assets/$coverFile"
  $cat = $categories | Where-Object { $_.id -eq $c.categoryId } | Select-Object -First 1
  $catName = if ($cat) { $cat.name } else { "หลักสูตรฝึกอบรมความปลอดภัย" }
  $formatsText = if ($c.formats) { ($c.formats -join " / ") } else { "Public / In-House" }
  $metaDesc = "$($c.title) ($($c.code)) — $($c.summary) ระยะเวลา $($c.duration) รูปแบบ $formatsText โทร $phone"
  if ($metaDesc.Length -gt 240) { $metaDesc = $metaDesc.Substring(0, 237) + "..." }

  $syllabusListHtml = (($c.syllabus | Where-Object { $_ }) | ForEach-Object { "<li>$(Esc $_)</li>" }) -join "`n            "
  $delivListHtml = (($c.deliverables | Where-Object { $_ }) | ForEach-Object { "<li>$(Esc $_)</li>" }) -join "`n            "

  $courseRounds = $schedules | Where-Object { $_.courseId -eq $c.id -and $_.status -ne "closed" } | Sort-Object startDate
  $roundsHtml = if ($courseRounds.Count -gt 0) {
    $rows = ($courseRounds | ForEach-Object {
      "<tr><td><strong data-sch-dates=`"$(Esc $_.startDate)|$(Esc $_.endDate)`">$(Esc $_.startDate) ถึง $(Esc $_.endDate)</strong></td><td data-sch-time>$(Esc $_.timeRange)</td><td data-sch-loc data-sch-location=`"$(Esc $_.location)`" data-sch-province=`"$(Esc $_.province)`">$(Esc $_.location) ($(Esc $_.province))</td><td data-sch-seats=`"$(Esc $_.seatsLeft)`">$(Esc $_.seatsLeft) ที่นั่ง</td><td><a class=`"btn btn-accent btn-sm`" href=`"../?register=$(Esc $c.id)`" data-i18n=`"detail.bookRound`">จองรอบนี้</a></td></tr>"
    }) -join "`n"
    "<div class=`"table-card`"><table class=`"schedule-table`"><thead><tr><th data-i18n=`"schedule.colDate`">วันที่อบรม</th><th data-i18n=`"schedule.colDuration`">เวลา</th><th data-i18n=`"schedule.colLocation`">สถานที่ฝึกอบรม</th><th data-i18n=`"schedule.colSeats`">คงเหลือ</th><th data-i18n=`"schedule.colAction`">ดำเนินการ</th></tr></thead><tbody>$rows</tbody></table></div>"
  } else {
    "<p data-i18n=`"detail.noOpenRounds`">เปิดรับสมัครทั้งรูปแบบ Public Training (รวมรุ่นประจำเดือน) และ In-House Training (จัดส่งวิทยากรอบรมถึงสถานประกอบการของท่านทั่วประเทศ) สอบถามรอบล่าสุดได้ที่โทร $(Esc $phone) หรือ LINE: <a href=`"$(Esc $lineUrl)`" target=`"_blank`" rel=`"noopener noreferrer`">$(Esc $lineId)</a></p>"
  }

  $matchingInstructors = $instructors | Where-Object { $_.courseIds -contains $c.id }
  if (-not $matchingInstructors -or $matchingInstructors.Count -eq 0) { $matchingInstructors = $instructors | Select-Object -First 2 }
  $instHtml = ($matchingInstructors | ForEach-Object {
    "<li><strong>$(Esc $_.name)</strong> — $(Esc $_.title) ($(Esc $_.licenseNo), ประสบการณ์ $(Esc $_.experienceYears)+ ปี)</li>"
  }) -join "`n            "

  $relatedCourses = $courses | Where-Object { $_.categoryId -eq $c.categoryId -and $_.id -ne $c.id } | Select-Object -First 3
  if (-not $relatedCourses -or $relatedCourses.Count -eq 0) {
    $relatedCourses = $courses | Where-Object { $_.id -ne $c.id } | Select-Object -First 3
  }
  $relatedHtml = ($relatedCourses | ForEach-Object {
    $rSlug = Get-CourseSlug $_
    "<li><a href=`"$rSlug.html`"><strong>$(Esc $_.code)</strong> — <span data-related-course-id=`"$(Esc $_.id)`">$(Esc $_.title)</span></a></li>"
  }) -join "`n            "

  $courseSchemaObj = [ordered]@{
    "@context" = "https://schema.org"
    "@graph"   = @(
      $orgSchemaObj,
      [ordered]@{
        "@type" = "BreadcrumbList"
        "itemListElement" = @(
          [ordered]@{ "@type" = "ListItem"; "position" = 1; "name" = "หน้าแรก"; "item" = "$BaseUrl/" },
          [ordered]@{ "@type" = "ListItem"; "position" = 2; "name" = "หลักสูตรอบรมทั้งหมด"; "item" = "$BaseUrl/courses/" },
          [ordered]@{ "@type" = "ListItem"; "position" = 3; "name" = $c.title; "item" = $pageUrl }
        )
      },
      [ordered]@{
        "@type"        = "Course"
        "name"         = $c.title
        "courseCode"   = $c.code
        "description"  = $c.summary
        "url"          = $pageUrl
        "image"        = $ogImage
        "inLanguage"   = "th"
        "provider"     = [ordered]@{ "@id" = "$BaseUrl/#organization" }
        "educationalCredentialAwarded" = "วุฒิบัตรผ่านการฝึกอบรมความปลอดภัยตามกฎหมาย"
        "offers"       = [ordered]@{
          "@type"         = "Offer"
          "availability"  = "https://schema.org/InStock"
          "url"           = "$BaseUrl/?register=$($c.id)"
        }
        "hasCourseInstance" = [ordered]@{
          "@type"      = "CourseInstance"
          "courseMode" = $formatsText
          "location"   = [ordered]@{
            "@type" = "Place"
            "name"  = "ศูนย์ฝึกอบรม THE ONE SAFETY TRAINING (Public & In-House ทั่วประเทศ)"
            "address" = $address
          }
        }
      }
    )
  }
  $courseSchemaJson = ($courseSchemaObj | ConvertTo-Json -Depth 10 -Compress)

  $langSwitcherHtml = @'
        <div id="lang-switcher" class="lang-switcher" role="group" aria-label="Language">
          <button type="button" class="lang-btn is-active" data-set-lang="th" aria-pressed="true"><span>TH</span></button>
          <button type="button" class="lang-btn" data-set-lang="en" aria-pressed="false"><span>EN</span></button>
          <button type="button" class="lang-btn" data-set-lang="zh" aria-pressed="false"><span>中文</span></button>
        </div>
'@

  $coursePageHtml = @"
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#ffffff">
  <title>$(Esc $c.title) ($(Esc $c.code)) | THE ONE — SAFETY TRAINING</title>
  <meta name="description" content="$(Esc $metaDesc)">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="$pageUrl">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="THE ONE — SAFETY TRAINING">
  <meta property="og:title" content="$(Esc $c.title) ($(Esc $c.code)) — THE ONE SAFETY TRAINING">
  <meta property="og:description" content="$(Esc $metaDesc)">
  <meta property="og:url" content="$pageUrl">
  <meta property="og:image" content="$ogImage">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="670">
  <meta property="og:locale" content="th_TH">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="$(Esc $c.title) | THE ONE SAFETY">
  <meta name="twitter:description" content="$(Esc $c.summary)">
  <meta name="twitter:image" content="$ogImage">
  <link rel="icon" type="image/jpeg" href="../assets/the-one-logo.jpg?v=20261226c">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css?v=20261228a">
  <script type="application/ld+json">$courseSchemaJson</script>
</head>
<body data-seo-page="course-detail" data-course-id="$(Esc $c.id)" data-category-id="$(Esc $c.categoryId)">
  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand">
        <img src="../assets/the-one-logo.jpg?v=20261226c" alt="THE ONE — SAFETY TRAINING" class="brand-logo" width="46" height="46">
        <span class="brand-text">
          <strong class="brand-wordmark"><span class="wordmark-the">THE</span> <span class="wordmark-one">ONE</span></strong>
          <span>SAFETY TRAINING</span>
        </span>
      </a>
      <nav class="main-nav" aria-label="เมนูหลัก">
        <a href="../index.html" data-i18n="nav.home">หน้าแรก</a>
        <a href="../about.html" data-i18n="nav.about">เกี่ยวกับเรา</a>
        <a href="../courses.html" data-i18n="nav.courses">หลักสูตรอบรม</a>
        <a href="../schedule.html" data-i18n="nav.schedule">ตารางอบรม</a>
        <a href="../knowledge.html" data-i18n="nav.knowledge">คลังความรู้</a>
        <a href="../contact.html" data-i18n="nav.contact">ติดต่อเรา</a>
      </nav>
      <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap">
$langSwitcherHtml
        <a href="../index.html?register=$(Esc $c.id)" class="btn btn-accent" data-i18n="nav.registerCta">สมัครอบรมหลักสูตรนี้</a>
      </div>
    </div>
  </header>

  <main class="container course-page-shell">
    <nav class="course-breadcrumb" aria-label="Breadcrumb">
      <a href="../" data-i18n="nav.home">หน้าแรก</a>
      <span aria-hidden="true">/</span>
      <a href="./" data-i18n="seoDir.allCourses">หลักสูตรอบรมทั้งหมด</a>
      <span aria-hidden="true">/</span>
      <span>$(Esc $c.code)</span>
    </nav>

    <section class="course-page-hero">
      <div>
        <div class="course-popup-pills">
          <span class="badge badge-gold-counter">$(Esc $c.code)</span>
          <span id="seo-cat-badge" class="badge badge-amber">$(Esc $catName)</span>
          <span class="course-popup-meta-pill">$(Esc $formatsText)</span>
        </div>
        <h1 class="course-page-h1">$(Esc $c.title)</h1>
        <p class="course-page-summary">$(Esc $c.summary)</p>
        <div class="course-page-cta-strip">
          <a href="../?register=$(Esc $c.id)" class="btn btn-accent" data-i18n="modal.registerCourse">สมัครอบรม / ขอใบเสนอราคาหลักสูตรนี้ →</a>
          <a href="./" class="btn btn-outline course-popup-secondary-btn" data-i18n="nav.allCourses">ดูหลักสูตรทั้งหมด</a>
        </div>
      </div>
      <div class="course-page-media">
        <img src="../assets/$coverFile" alt="$(Esc $c.title)" width="1200" height="670" decoding="async" fetchpriority="high">
      </div>
    </section>

    <section class="detail-info-cards" style="margin-bottom:1.5rem">
      <div class="detail-info-box"><span data-i18n="detail.duration">ระยะเวลาอบรม</span><strong id="seo-duration">$(Esc $c.duration)</strong></div>
      <div class="detail-info-box"><span data-i18n="detail.publicPrice">อัตราค่าอบรม (Public)</span><strong id="seo-price-public"><a href="$(Esc $lineUrl)" target="_blank" rel="noopener noreferrer" class="course-price-line-link" data-i18n="courses.contactPrice">ติดต่อสอบถามราคา</a></strong></div>
      <div class="detail-info-box"><span data-i18n="detail.inhouseFormat">รูปแบบ In-House</span><strong id="seo-inhouse-note"><a href="$(Esc $lineUrl)" target="_blank" rel="noopener noreferrer" class="course-price-line-link" data-i18n="courses.contactPrice">ติดต่อสอบถามราคา</a></strong></div>
    </section>

    <div class="course-page-grid">
      <article class="course-page-card">
        <h2 data-i18n="detail.syllabus">หัวข้อการฝึกอบรม</h2>
        <ul id="seo-syllabus-list" class="detail-list">
          $syllabusListHtml
        </ul>
      </article>
      <article class="course-page-card">
        <h2 data-i18n="detail.deliverables">สิ่งที่ผู้เข้าอบรมจะได้รับ</h2>
        <ul id="seo-deliverables-list" class="detail-list">
          $delivListHtml
        </ul>
      </article>
      <article class="course-page-card">
        <h2 data-i18n="detail.legalRef">กฎหมายและมาตรฐานอ้างอิง</h2>
        <p id="seo-legal-ref">$(Esc $c.legalRef)</p>
        <h2 style="margin-top:1rem" data-i18n="detail.audience">กลุ่มเป้าหมาย / ผู้ที่ต้องเข้าอบรม</h2>
        <p id="seo-target-audience">$(Esc $c.targetAudience)</p>
      </article>
      <article class="course-page-card">
        <h2 data-i18n="nav.instructorsFull">ทีมวิทยากรผู้รับผิดชอบหลักสูตร</h2>
        <ul class="detail-list">
          $instHtml
        </ul>
      </article>
    </div>

    <section class="course-page-card" style="margin-bottom:1.5rem">
      <h2 data-i18n="detail.openRounds">ตารางรอบอบรมและการจองสิทธิ์</h2>
      $roundsHtml
    </section>

    <section class="course-page-card" style="margin-bottom:1.5rem">
      <h2 data-i18n="hero.licensesTitle">ความน่าเชื่อถือและใบอนุญาตศูนย์ฝึกอบรม</h2>
      <div class="hero-licenses-grid" style="margin-bottom:1rem">
        $licenseBadgesHtml
      </div>
      <p id="seo-tax-note" class="no-margin">ค่าใช้จ่ายในการฝึกอบรมสามารถออกใบกำกับภาษีและนำไปลดหย่อนภาษีได้ 200% ตาม พ.ร.บ.ส่งเสริมการพัฒนาฝีมือแรงงาน</p>
    </section>

    <section class="course-page-card">
      <h2 data-i18n="detail.relatedCourses">หลักสูตรที่เกี่ยวข้อง</h2>
      <ul class="detail-list">
        $relatedHtml
      </ul>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <h3>THE ONE — SAFETY TRAINING</h3>
        <p id="seo-footer-address" class="footer-text">$(Esc $address)</p>
      </div>
      <div>
        <h4 data-i18n="footer.contactHeading">ติดต่อฝ่ายฝึกอบรม</h4>
        <ul class="footer-list">
          <li><span data-i18n="utility.telPrefix">โทรศัพท์</span>: <strong>$(Esc $phone)</strong></li>
          <li>LINE Official: <a href="$(Esc $lineUrl)" target="_blank" rel="noopener noreferrer" class="footer-social-link"><strong>$(Esc $lineId)</strong></a></li>
          <li><span data-i18n="footer.emailLabel">อีเมล:</span> $(Esc $email)</li>
        </ul>
      </div>
      <div>
        <h4 data-i18n="footer.coursesHeading">ลิงก์หลักสูตร</h4>
        <ul class="footer-list">
          <li><a href="../" class="footer-social-link" data-i18n="seoDir.backHome">กลับหน้าแรกเว็บไซต์</a></li>
          <li><a href="./" class="footer-social-link" data-i18n="seoDir.allCourses">หน้ารวมหลักสูตรทั้งหมด</a></li>
        </ul>
      </div>
    </div>
  </footer>
  <script src="../js/i18n.js?v=20261228a" defer></script>
  <script src="../js/seo-i18n.js?v=20261228a" defer></script>
</body>
</html>
"@
  Write-Utf8NoBom (Join-Path $coursesDir "$slug.html") $coursePageHtml
}

# Directory page: public/courses/index.html
$dirCardsHtml = ($courses | ForEach-Object {
  $c = $_
  $slug = Get-CourseSlug $c
  $coverFile = Get-CourseCoverFile $c
  $cat = $categories | Where-Object { $_.id -eq $c.categoryId } | Select-Object -First 1
  $catName = if ($cat) { $cat.name } else { "หลักสูตรอบรมความปลอดภัย" }
  @"
      <article class="course-card" data-course-id="$(Esc $c.id)" data-category-id="$(Esc $c.categoryId)">
        <div class="course-card-media course-card-media--photo">
          <a href="$slug.html"><img src="../assets/$coverFile" alt="$(Esc $c.title)" width="1200" height="670" loading="lazy" decoding="async"></a>
        </div>
        <div class="course-card-body">
          <div class="course-card-top">
            <div class="course-headband-left">
              <span class="course-code-pill">$(Esc $c.code)</span>
              <span class="course-cat-label">$(Esc $catName)</span>
            </div>
          </div>
          <h2 class="course-card-title"><a class="course-card-title-link" href="$slug.html">$(Esc $c.title)</a></h2>
          <p class="course-card-summary">$(Esc $c.summary)</p>
          <div class="course-card-footer">
            <div class="course-meta-inline">
              <div class="course-meta-pill"><span data-i18n="courses.durationLabel">ระยะเวลา</span><strong data-course-duration>$(Esc $c.duration)</strong></div>
              <div class="course-meta-pill"><span data-i18n="courses.publicFeeLabel">ค่าอบรม Public</span><strong><a href="$(Esc $lineUrl)" target="_blank" rel="noopener noreferrer" class="course-price-line-link" data-course-price data-i18n="courses.contactPrice">ติดต่อสอบถามราคา</a></strong></div>
            </div>
            <div class="course-card-actions">
              <a href="$slug.html" class="btn btn-outline btn-sm" data-i18n="courses.detailBtn">อ่านรายละเอียด</a>
              <a href="../?register=$(Esc $c.id)" class="btn btn-accent btn-sm" data-i18n="courses.registerBtn">สมัครอบรม</a>
            </div>
          </div>
        </div>
      </article>
"@
}) -join "`n"

$dirSchemaObj = [ordered]@{
  "@context" = "https://schema.org"
  "@graph"   = @(
    $orgSchemaObj,
    [ordered]@{
      "@type"       = "CollectionPage"
      "url"         = "$BaseUrl/courses/"
      "name"        = "หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด | THE ONE — SAFETY TRAINING"
      "inLanguage"  = "th-TH"
      "mainEntity"  = [ordered]@{
        "@type"           = "ItemList"
        "numberOfItems"   = $itemListElements.Count
        "itemListElement" = $itemListElements
      }
    }
  )
}
$dirSchemaJson = ($dirSchemaObj | ConvertTo-Json -Depth 10 -Compress)

$dirHtml = @"
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#ffffff">
  <title>หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด ($($courses.Count) หลักสูตร) | THE ONE — SAFETY TRAINING</title>
  <meta name="description" content="รวมหลักสูตรอบรมความปลอดภัยในการทำงานตามกฎหมาย จป.หัวหน้างาน จป.บริหาร จป.เทคนิค คปอ. งานบนที่สูง IRATA ที่อับอากาศ ดับเพลิง ไฟฟ้า ปั้นจั่น หม้อไอน้ำ โฟล์คลิฟท์ สารเคมี และพนักงานใหม่">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="$BaseUrl/courses/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="THE ONE — SAFETY TRAINING">
  <meta property="og:title" content="หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด | THE ONE — SAFETY TRAINING">
  <meta property="og:description" content="เลือกดูรายละเอียดทุกหลักสูตรอบรมความปลอดภัย พร้อมกฎหมายอ้างอิง หัวข้ออบรม และตารางเปิดรับสมัครทั้ง Public และ In-House">
  <meta property="og:url" content="$BaseUrl/courses/">
  <meta property="og:image" content="$BaseUrl/assets/training-classroom.jpg">
  <meta property="og:locale" content="th_TH">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/jpeg" href="../assets/the-one-logo.jpg?v=20261226c">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css?v=20261228a">
  <script type="application/ld+json">$dirSchemaJson</script>
</head>
<body data-seo-page="course-dir">
  <header class="site-header">
    <div class="container header-inner">
      <a href="../index.html" class="brand">
        <img src="../assets/the-one-logo.jpg?v=20261226c" alt="THE ONE — SAFETY TRAINING" class="brand-logo" width="46" height="46">
        <span class="brand-text">
          <strong class="brand-wordmark"><span class="wordmark-the">THE</span> <span class="wordmark-one">ONE</span></strong>
          <span>SAFETY TRAINING</span>
        </span>
      </a>
      <nav class="main-nav" aria-label="เมนูหลัก">
        <a href="../index.html" data-i18n="nav.home">หน้าแรก</a>
        <a href="../about.html" data-i18n="nav.about">เกี่ยวกับเรา</a>
        <a href="../courses.html" data-i18n="nav.courses">หลักสูตรอบรม</a>
        <a href="../schedule.html" data-i18n="nav.schedule">ตารางอบรม</a>
        <a href="../knowledge.html" data-i18n="nav.knowledge">คลังความรู้</a>
        <a href="../contact.html" data-i18n="nav.contact">ติดต่อเรา</a>
      </nav>
      <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap">
        <div id="lang-switcher" class="lang-switcher" role="group" aria-label="Language">
          <button type="button" class="lang-btn is-active" data-set-lang="th" aria-pressed="true"><span>TH</span></button>
          <button type="button" class="lang-btn" data-set-lang="en" aria-pressed="false"><span>EN</span></button>
          <button type="button" class="lang-btn" data-set-lang="zh" aria-pressed="false"><span>中文</span></button>
        </div>
        <a href="../index.html?register=$($courses[0].id)" class="btn btn-accent" data-i18n="modal.registerCourse">สมัครอบรม / ขอใบเสนอราคา</a>
      </div>
    </div>
  </header>

  <main class="container course-page-shell">
    <nav class="course-breadcrumb" aria-label="Breadcrumb">
      <a href="../" data-i18n="nav.home">หน้าแรก</a>
      <span aria-hidden="true">/</span>
      <span data-i18n="seoDir.allCourses">หลักสูตรอบรมทั้งหมด ($($courses.Count) หลักสูตร)</span>
    </nav>
    <h1 data-i18n="seoDir.title">หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด</h1>
    <p class="hero-description" data-i18n="seoDir.subtitle">รวมหลักสูตรมาตรฐานกรมสวัสดิการและคุ้มครองแรงงาน (ใบอนุญาต 1301-03-2569-0154, 1302-03-2569-0148) และมาตรฐาน ISO 9001:2015 กดเลือกแต่ละหลักสูตรเพื่อดูรายละเอียดครบถ้วนและ URL เฉพาะหลักสูตร</p>
    <div class="course-directory-grid">
      $dirCardsHtml
    </div>
  </main>
  <script src="../js/i18n.js?v=20261228a" defer></script>
  <script src="../js/seo-i18n.js?v=20261228a" defer></script>
</body>
</html>
"@
Write-Utf8NoBom (Join-Path $coursesDir "index.html") $dirHtml

# Write sitemap.xml
$urlEntries = ($sitemapUrls | ForEach-Object {
  @"
  <url>
    <loc>$(Esc $_.loc)</loc>
    <lastmod>$($_.lastmod)</lastmod>
    <changefreq>$($_.changefreq)</changefreq>
    <priority>$($_.priority)</priority>
  </url>
"@
}) -join "`n"

$sitemapXml = @"
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
$urlEntries
</urlset>
"@
Write-Utf8NoBom $sitemapPath $sitemapXml

"Generated $($courses.Count) course pages + courses/index.html + sitemap.xml ($($sitemapUrls.Count) URLs) and updated index.html"
