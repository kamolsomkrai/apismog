# คู่มือ API แบบละเอียด: routes ดั้งเดิมและ API v2

ปรับปรุง 28 ธันวาคม 2569

เอกสารนี้มี **98 routes** แยกเป็น API v2 จำนวน 47 routes, routes ดั้งเดิม 48 routes และระบบเอกสาร/สถานะ 3 routes แต่ละรายการประกอบด้วยพารามิเตอร์ ตัวอย่างคำขอ และตัวอย่างข้อมูลตอบกลับ

ข้อมูลตัวอย่างทั้งหมดเป็นข้อมูลสมมติสำหรับอธิบายโครงสร้าง ชื่อผู้รับบริการ หน่วยบริการ รหัสบุคคล และรหัสรายการในตัวอย่างไม่ใช่ข้อมูลจริง ให้แทนรหัสตัวอย่างด้วยรหัสของรายการที่ต้องการใช้งาน

## 1. วิธีอ่านคู่มือและใช้ตัวอย่าง

| รายการ | ค่า |
| --- | --- |
| Base URL ในเครื่อง | `http://localhost:3000` |
| Base URL ตัวอย่างบนเซิร์ฟเวอร์ | `https://epinorth-api.ddc.moph.go.th` |
| API ใหม่ | `/api/public/v2/*` |
| Swagger | `/api-docs/` |
| OpenAPI JSON | `/api-docs.json` |

Routes ดั้งเดิมคงชื่อและตำแหน่งเดิม เช่น `/api/public/*`, `/api/region1_export/*`, `/api/measure1` ถึง `/api/measure4` และ `/api/smog_import_v2` ส่วน routes ใหม่ใช้ `/api/public/v2/*`

ตัวอย่างคำสั่งใช้ `curl.exe` บน PowerShell หากใช้ Bash หรือ macOS/Linux เปลี่ยนเป็น `curl` ได้ ให้รันคำสั่งจากโฟลเดอร์รากโปรเจกต์เพื่ออ่านไฟล์ตัวอย่างใน `docs/api/requests/`

ไฟล์ประกอบ: [Postman Collection](docs/api/APISmog.postman_collection.json), [ชุดตัวอย่างข้อมูล JSON](docs/api/route-examples.json) และ [ตัวอย่าง Request body](docs/api/requests/)

คำขอ `GET` ส่งข้อมูลผ่าน Path/Query และไม่มี JSON body; คำขอที่มี body ใช้ `Content-Type: application/json` รูปภาพ/PDF เป็นข้อมูลไบนารีจึงใช้ `--output` บันทึกไฟล์ แล้วเปิดตาม `Content-Type` ที่ได้รับ

ค่าสรุปอาจเป็นตัวเลขหรือข้อความตัวเลข และค่าว่างอาจเป็น `null` ฟิลด์วันอย่าง `start_date`/`end_date` ใช้ `YYYY-MM-DD` ส่วนวันเวลาตอบกลับอาจเป็น ISO 8601 เช่น `2026-12-01T02:00:00.000Z`

### รูปแบบแบ่งหน้าของ API v2


```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 0,
    "current_page": 1,
    "per_page": 100,
    "last_page": 1
  }
}
```


อ่าน `pagination.last_page` แล้ววน `page` ให้ครบ หากต้องการข้อมูลทั้งหมดที่ตรงตัวกรอง โดยส่งตัวกรองชุดเดิมในทุกหน้า

### ตัวอย่างวนรับข้อมูลทุกหน้า


```javascript
async function readAll(baseUrl, route, filters = {}) {
  const rows = [];
  for (let page = 1; ; page++) {
    const url = new URL(route, baseUrl);
    for (const [name, value] of Object.entries(filters)) url.searchParams.set(name, String(value));
    url.searchParams.set('page', String(page));
    url.searchParams.set('limit', '1000');
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const result = await response.json();
    rows.push(...result.data);
    if (page >= result.pagination.last_page) return rows;
  }
}
const rows = await readAll('http://localhost:3000', '/api/public/v2/measures/1', { province: '50', year: 2569 });
```


## 2. สารบัญครบทุก routes

| ลำดับ | Method | Route | รายละเอียด |
| --- | --- | --- | --- |
| 1 | GET | [`/api/public/v2/catalog`](#get-api-public-v2-catalog) | รายการ API สาธารณะและพารามิเตอร์ที่รองรับ |
| 2 | GET | [`/api/public/v2/provinces`](#get-api-public-v2-provinces) | รายชื่อจังหวัดเขตสุขภาพที่ 1 |
| 3 | GET | [`/api/public/v2/districts`](#get-api-public-v2-districts) | รายชื่ออำเภอ |
| 4 | GET | [`/api/public/v2/hospitals`](#get-api-public-v2-hospitals) | รายชื่อหน่วยบริการ |
| 5 | GET | [`/api/public/v2/activity-categories`](#get-api-public-v2-activity-categories) | ประเภทกิจกรรมมาตรการที่ 1 |
| 6 | GET | [`/api/public/v2/activities`](#get-api-public-v2-activities) | รายการกิจกรรมมาตรการทั้ง 4 |
| 7 | GET | [`/api/public/v2/measures/4/periods`](#get-api-public-v2-measures-4-periods) | ช่วงเวลาเปิดศูนย์ PHEOC และประกาศห้ามเผา |
| 8 | GET | [`/api/public/v2/images`](#get-api-public-v2-images) | รายการรูปภาพประกอบมาตรการ |
| 9 | GET | [`/api/public/v2/hotspots`](#get-api-public-v2-hotspots) | ข้อมูลจุดความร้อน |
| 10 | GET | [`/api/public/v2/diseases/hospitals`](#get-api-public-v2-diseases-hospitals) | จำนวนผู้ป่วยแยกตามโรคและโรงพยาบาล |
| 11 | GET | [`/api/public/v2/diseases/districts`](#get-api-public-v2-diseases-districts) | จำนวนผู้ป่วยแยกตามโรคและอำเภอ |
| 12 | GET | [`/api/public/v2/diseases/daily`](#get-api-public-v2-diseases-daily) | สถิติการรับบริการรายวันตามรหัสโรคและกลุ่มอายุ |
| 13 | GET | [`/api/public/v2/clusters`](#get-api-public-v2-clusters) | สรุปกลุ่มก้อนผู้ป่วยระดับหน่วยบริการ |
| 14 | GET | [`/api/public/v2/supplies/catalog`](#get-api-public-v2-supplies-catalog) | บัญชีรายการเวชภัณฑ์ |
| 15 | GET | [`/api/public/v2/supplies/stock`](#get-api-public-v2-supplies-stock) | คงคลังเวชภัณฑ์ปัจจุบันรายหน่วยบริการ |
| 16 | GET | [`/api/public/v2/proactive/campaigns`](#get-api-public-v2-proactive-campaigns) | รอบกิจกรรมเฝ้าระวังเชิงรุก |
| 17 | GET | [`/api/public/v2/facilities`](#get-api-public-v2-facilities) | ข้อมูลที่ตั้งและประเภทสถานพยาบาล |
| 18 | GET | [`/api/public/v2/disease-groups`](#get-api-public-v2-disease-groups) | กลุ่มโรคที่ใช้กรองรายงานสุขภาพ |
| 19 | GET | [`/api/public/v2/population`](#get-api-public-v2-population) | ประชากรอ้างอิงรายจังหวัดและปี |
| 20 | GET | [`/api/public/v2/diseases/kpi`](#get-api-public-v2-diseases-kpi) | ตัวชี้วัด จำนวนผู้ป่วย และอัตราป่วยต่อแสนประชากร |
| 21 | GET | [`/api/public/v2/diseases/monthly`](#get-api-public-v2-diseases-monthly) | สรุปจำนวนผู้ป่วยรายเดือนตามชุดข้อมูลรายงาน |
| 22 | GET | [`/api/public/v2/diseases/weekly`](#get-api-public-v2-diseases-weekly) | สถิติผู้ป่วยรายโรงพยาบาลสำหรับรายงานสัปดาห์ |
| 23 | GET | [`/api/public/v2/diseases/sex-age`](#get-api-public-v2-diseases-sex-age) | จำนวนผู้ป่วยแยกตามเพศและกลุ่มอายุ |
| 24 | GET | [`/api/public/v2/diseases/chronic`](#get-api-public-v2-diseases-chronic) | จำนวนผู้ป่วยโรคเรื้อรังแยกตามเพศ |
| 25 | GET | [`/api/public/v2/situation`](#get-api-public-v2-situation) | สถานการณ์ฝุ่นและผู้ป่วย 4 กลุ่มโรครายวัน |
| 26 | GET | [`/api/public/v2/reporting/receipts`](#get-api-public-v2-reporting-receipts) | ประวัติรับรายงานระดับหน่วยบริการ |
| 27 | GET | [`/api/public/v2/files`](#get-api-public-v2-files) | รายการไฟล์แนบมาตรการ ทั้งรูปภาพและ PDF |
| 28 | GET | [`/api/public/v2/measures/1`](#get-api-public-v2-measures-1) | การเตรียมความพร้อม |
| 29 | GET | [`/api/public/v2/measures/2`](#get-api-public-v2-measures-2) | การดูแลกลุ่มเสี่ยง |
| 30 | GET | [`/api/public/v2/measures/3`](#get-api-public-v2-measures-3) | บริการทางการแพทย์และห้องปลอดฝุ่น |
| 31 | GET | [`/api/public/v2/measures/4`](#get-api-public-v2-measures-4) | การจัดการสถานการณ์และบังคับใช้กฎหมาย |
| 32 | GET | [`/api/public/v2/measures/1/{id}`](#get-api-public-v2-measures-1-id) | รายละเอียดมาตรการที่ 1 ตามรหัสระเบียน |
| 33 | GET | [`/api/public/v2/measures/2/{id}`](#get-api-public-v2-measures-2-id) | รายละเอียดมาตรการที่ 2 ตามรหัสระเบียน |
| 34 | GET | [`/api/public/v2/measures/3/{id}`](#get-api-public-v2-measures-3-id) | รายละเอียดมาตรการที่ 3 ตามรหัสระเบียน |
| 35 | GET | [`/api/public/v2/measures/4/{id}`](#get-api-public-v2-measures-4-id) | รายละเอียดมาตรการที่ 4 ตามรหัสระเบียน |
| 36 | GET | [`/api/public/v2/measures/summary`](#get-api-public-v2-measures-summary) | สรุปมาตรการทั้ง 4 แยกจังหวัดและปี |
| 37 | GET | [`/api/public/v2/diseases/summary`](#get-api-public-v2-diseases-summary) | สรุปจำนวนผู้ป่วยแยกจังหวัด กลุ่มโรค และช่วงเวลา |
| 38 | GET | [`/api/public/v2/supplies/summary`](#get-api-public-v2-supplies-summary) | สรุปยอดคงคลังเวชภัณฑ์รายจังหวัด |
| 39 | GET | [`/api/public/v2/pm25`](#get-api-public-v2-pm25) | ข้อมูลการตรวจวัด PM2.5 |
| 40 | GET | [`/api/public/v2/pm25/summary`](#get-api-public-v2-pm25-summary) | ค่าเฉลี่ย ต่ำสุด และสูงสุดของ PM2.5 รายอำเภอต่อวัน |
| 41 | GET | [`/api/public/v2/images/{id}`](#get-api-public-v2-images-id) | เปิดรูปภาพหรือ PDF ตามรหัสไฟล์แนบ รุ่น 2 |
| 42 | GET | [`/api/public/v2/files/{id}`](#get-api-public-v2-files-id) | เปิดไฟล์แนบมาตรการ รูปภาพหรือ PDF |
| 43 | GET | [`/api/public/v2/proactive/summary`](#get-api-public-v2-proactive-summary) | สรุปการเฝ้าระวังเชิงรุก: จำนวนผู้ตอบและผู้มีอาการจาก PM2.5 |
| 44 | GET | [`/api/public/v2/proactive/symptoms`](#get-api-public-v2-proactive-symptoms) | สรุปการเฝ้าระวังเชิงรุก: อาการผิดปกติ |
| 45 | GET | [`/api/public/v2/proactive/chronic`](#get-api-public-v2-proactive-chronic) | สรุปการเฝ้าระวังเชิงรุก: โรคประจำตัว |
| 46 | GET | [`/api/public/v2/proactive/behaviors`](#get-api-public-v2-proactive-behaviors) | สรุปการเฝ้าระวังเชิงรุก: พฤติกรรมป้องกันตนเอง |
| 47 | GET | [`/api/public/v2/proactive/services`](#get-api-public-v2-proactive-services) | สรุปการเฝ้าระวังเชิงรุก: การใช้บริการและรับอุปกรณ์ป้องกัน |
| 48 | POST | [`/api/auth/register`](#post-api-auth-register) | ส่งข้อมูลลงทะเบียนผู้ใช้ |
| 49 | POST | [`/api/auth/login`](#post-api-auth-login) | ส่งชื่อผู้ใช้และรหัสผ่าน |
| 50 | POST | [`/api/auth/gettoken`](#post-api-auth-gettoken) | รับข้อมูล token ในผลตอบกลับ |
| 51 | POST | [`/api/auth/logout`](#post-api-auth-logout) | ส่งคำขอออกจากระบบ |
| 52 | GET | [`/api/auth/user`](#get-api-auth-user) | รับข้อมูลผู้ใช้ |
| 53 | GET | [`/api/supplies`](#get-api-supplies) | อ่านรายการเวชภัณฑ์ |
| 54 | GET | [`/api/supplies/{id}`](#get-api-supplies-id) | อ่านเวชภัณฑ์ตามรหัส |
| 55 | POST | [`/api/supplies`](#post-api-supplies) | ส่งข้อมูลเวชภัณฑ์รายการใหม่ |
| 56 | GET | [`/api/supplies/supplyhos`](#get-api-supplies-supplyhos) | อ่านข้อมูลเวชภัณฑ์ตามหน่วยบริการ |
| 57 | PUT | [`/api/supplies/{id}`](#put-api-supplies-id) | ส่งข้อมูลปรับปรุงยอดเวชภัณฑ์ |
| 58 | DELETE | [`/api/supplies/{id}`](#delete-api-supplies-id) | ส่งคำขอลบรายการเวชภัณฑ์ |
| 59 | GET | [`/api/frontend/supplielist`](#get-api-frontend-supplielist) | อ่านบัญชีเวชภัณฑ์ |
| 60 | GET | [`/api/frontend/summary`](#get-api-frontend-summary) | อ่านข้อมูลสรุปคงคลังล่าสุด |
| 61 | POST | [`/api/frontend/hospitallist`](#post-api-frontend-hospitallist) | อ่านรายการหน่วยบริการ |
| 62 | POST | [`/api/frontend/supplydata`](#post-api-frontend-supplydata) | รับยอดคงคลังของหน่วยบริการและเวชภัณฑ์ |
| 63 | GET | [`/api/frontend/supplyhos`](#get-api-frontend-supplyhos) | อ่านยอดเวชภัณฑ์จำแนกหน่วยบริการ |
| 64 | GET | [`/api/activities`](#get-api-activities) | อ่านประเภทกิจกรรม |
| 65 | POST | [`/api/activities`](#post-api-activities) | ส่งข้อมูลสร้างกิจกรรม |
| 66 | GET | [`/api/measure1`](#get-api-measure1) | อ่านจำนวนกิจกรรมมาตรการ 1 |
| 67 | PUT | [`/api/measure1`](#put-api-measure1) | ส่งข้อมูลกิจกรรมมาตรการ 1 พร้อมรายการอ้างอิงไฟล์ |
| 68 | GET | [`/api/measure2`](#get-api-measure2) | อ่านข้อมูลสรุปมาตรการ 2 |
| 69 | PUT | [`/api/measure2`](#put-api-measure2) | ส่งข้อมูลบันทึกหรือปรับปรุงมาตรการ 2 |
| 70 | POST | [`/api/measure2/show`](#post-api-measure2-show) | รับรายละเอียดมาตรการ 2 |
| 71 | GET | [`/api/measure3`](#get-api-measure3) | อ่านข้อมูลสรุปมาตรการ 3 |
| 72 | PUT | [`/api/measure3`](#put-api-measure3) | ส่งข้อมูลบันทึกหรือปรับปรุงมาตรการ 3 |
| 73 | POST | [`/api/measure3/show`](#post-api-measure3-show) | รับรายละเอียดมาตรการ 3 |
| 74 | GET | [`/api/measure4`](#get-api-measure4) | อ่านข้อมูลสรุปมาตรการ 4 |
| 75 | PUT | [`/api/measure4`](#put-api-measure4) | ส่งข้อมูลปรับปรุงมาตรการ 4 |
| 76 | POST | [`/api/measure4`](#post-api-measure4) | ส่งข้อมูลสร้างมาตรการ 4 |
| 77 | POST | [`/api/measure4/show`](#post-api-measure4-show) | รับรายละเอียดมาตรการ 4 |
| 78 | POST | [`/api/pher/getpatientinjurydead`](#post-api-pher-getpatientinjurydead) | รับรายการอุบัติเหตุที่มีข้อมูลเสียชีวิต |
| 79 | PUT | [`/api/pher/deletepatientinjurydead`](#put-api-pher-deletepatientinjurydead) | ส่งรหัสรายการเพื่อปรับสถานะข้อมูล |
| 80 | POST | [`/api/pher/getinjuryrti`](#post-api-pher-getinjuryrti) | รับสถิติอุบัติเหตุรายจังหวัด |
| 81 | POST | [`/api/pher/getinjurytotal`](#post-api-pher-getinjurytotal) | รับสถิติอุบัติเหตุรวม |
| 82 | POST | [`/api/pher/getriskvehicle`](#post-api-pher-getriskvehicle) | รับสรุปประเภทยานพาหนะ |
| 83 | POST | [`/api/pher/riskrti`](#post-api-pher-riskrti) | รับสรุปปัจจัยเสี่ยงอุบัติเหตุ |
| 84 | POST | [`/api/pher/riskroad`](#post-api-pher-riskroad) | รับสรุปประเภทถนน |
| 85 | POST | [`/api/public/diseasebyhospital`](#post-api-public-diseasebyhospital) | รับจำนวนผู้ป่วยแยกโรงพยาบาลแบบดั้งเดิม |
| 86 | POST | [`/api/public/pm25`](#post-api-public-pm25) | รับ PM2.5 รายอำเภอแบบดั้งเดิม |
| 87 | GET | [`/api/public/activitylist`](#get-api-public-activitylist) | รับรายการกิจกรรมพร้อมข้อมูลไฟล์แนบแบบดั้งเดิม |
| 88 | GET | [`/api/public/cluster`](#get-api-public-cluster) | รับสรุปกลุ่มก้อนผู้ป่วยแบบดั้งเดิม |
| 89 | POST | [`/api/region1_export/pm25`](#post-api-region1-export-pm25) | รับสรุปฝุ่นรายวันระดับจังหวัด |
| 90 | POST | [`/api/region1_export/preparation`](#post-api-region1-export-preparation) | รับสรุปการเตรียมความพร้อมรายจังหวัด |
| 91 | POST | [`/api/region1_export/emergency`](#post-api-region1-export-emergency) | รับสรุปสถานการณ์ฉุกเฉินรายจังหวัด |
| 92 | POST | [`/api/region1_export/health`](#post-api-region1-export-health) | รับสรุปการดูแลกลุ่มเปราะบางรายจังหวัด |
| 93 | POST | [`/api/smog_import`](#post-api-smog-import) | ส่งชุดข้อมูลนำเข้าแบบดั้งเดิม |
| 94 | GET | [`/api/smog_import/records`](#get-api-smog-import-records) | รับรายการข้อมูลนำเข้า |
| 95 | POST | [`/api/smog_import_v2`](#post-api-smog-import-v2) | ส่งชุดข้อมูลนำเข้าและรับรหัสอ้างอิงคำขอ |
| 96 | GET | [`/api/health`](#get-api-health) | รับสถานะโปรเซส API |
| 97 | GET | [`/api-docs.json`](#get-api-docs-json) | รับเอกสาร OpenAPI JSON |
| 98 | GET | [`/api-docs/`](#get-api-docs) | เปิดหน้าเอกสาร Swagger UI |

## 3. API v2

<a id="get-api-public-v2-catalog"></a>

### 1. GET `/api/public/v2/catalog`

รายการ API สาธารณะและพารามิเตอร์ที่รองรับ

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/catalog
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/catalog'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "method": "GET",
      "path": "/api/public/v2/provinces",
      "description": "รายชื่อจังหวัดเขตสุขภาพที่ 1",
      "parameters": [
        {
          "name": "page",
          "in": "query",
          "required": false,
          "description": "หมายเลขหน้า"
        }
      ],
      "fields": [
        "provcode",
        "provname"
      ]
    }
  ]
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].method` | string | วิธีส่งรายงาน | `"GET"` |
| `data[].path` | string | ข้อมูล path | `"/api/public/v2/provinces"` |
| `data[].description` | string | ข้อมูล description | `"รายชื่อจังหวัดเขตสุขภาพที่ 1"` |
| `data[].parameters[].name` | string | ข้อมูล name | `"page"` |
| `data[].parameters[].in` | string | ข้อมูล in | `"query"` |
| `data[].parameters[].required` | boolean | ข้อมูล required | `false` |
| `data[].parameters[].description` | string | ข้อมูล description | `"หมายเลขหน้า"` |
| `data[].fields[]` | string | ข้อมูล fields | `"provname"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-provinces"></a>

### 2. GET `/api/public/v2/provinces`

รายชื่อจังหวัดเขตสุขภาพที่ 1

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/provinces?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/provinces?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "provcode": "50",
      "provname": "เชียงใหม่"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-districts"></a>

### 3. GET `/api/public/v2/districts`

รายชื่ออำเภอ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/districts?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/districts?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "distcode": "5001",
      "dist_name_th": "เมืองเชียงใหม่",
      "provcode": "50",
      "provname": "เชียงใหม่"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].distcode` | string | รหัสอำเภอ | `"5001"` |
| `data[].dist_name_th` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-hospitals"></a>

### 4. GET `/api/public/v2/hospitals`

รายชื่อหน่วยบริการ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/hospitals?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/hospitals?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "hospcode": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "provcode": "50",
      "distcode": "5001",
      "subdistcode": "500101"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].distcode` | string | รหัสอำเภอ | `"5001"` |
| `data[].subdistcode` | string | รหัสตำบล | `"500101"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-activity-categories"></a>

### 5. GET `/api/public/v2/activity-categories`

ประเภทกิจกรรมมาตรการที่ 1

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/activity-categories?page=1&limit=2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/activity-categories?page=1&limit=2'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "des": "ประชาสัมพันธ์และเตรียมความพร้อม"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].id` | number | รหัสรายการ | `1` |
| `data[].des` | string | ชื่อประเภทกิจกรรม | `"ประชาสัมพันธ์และเตรียมความพร้อม"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-activities"></a>

### 6. GET `/api/public/v2/activities`

รายการกิจกรรมมาตรการทั้ง 4

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/activities?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/activities?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

แต่ละกิจกรรมมี `attachments` สำหรับรูปภาพและ PDF พร้อม `file_url` และมี `images` สำหรับรูปภาพพร้อม `image_url` หากกิจกรรมไม่มีไฟล์แนบ ทั้งสองฟิลด์จะเป็นอาร์เรย์ว่าง `[]`

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "activity_id": 3001,
      "activity_type": 1,
      "hosp_code": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "prov_code": "50",
      "provname": "เชียงใหม่",
      "dist_code": "5001",
      "year": 2569,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z",
      "images": [
        {
          "upload_id": 1001,
          "measure1_id": 2001,
          "file_type": "image/jpeg",
          "extension": "jpg",
          "file_size": 1024,
          "image_url": "http://localhost:3000/api/public/v2/images/1001",
          "file_url": "http://localhost:3000/api/public/v2/files/1001"
        }
      ],
      "attachments": [
        {
          "upload_id": 1001,
          "measure1_id": 2001,
          "file_type": "image/jpeg",
          "extension": "jpg",
          "file_size": 1024,
          "image_url": "http://localhost:3000/api/public/v2/images/1001",
          "file_url": "http://localhost:3000/api/public/v2/files/1001"
        },
        {
          "upload_id": 1002,
          "measure1_id": 2001,
          "file_type": "application/pdf",
          "extension": "pdf",
          "file_size": 1024,
          "file_url": "http://localhost:3000/api/public/v2/files/1002"
        }
      ]
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].activity_type` | number | หมายเลขมาตรการ | `1` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].images[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `data[].images[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].images[].file_type` | string | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `data[].images[].extension` | string | นามสกุลไฟล์ | `"jpg"` |
| `data[].images[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].images[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data[].images[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `data[].attachments[].upload_id` | number | รหัสไฟล์แนบ | `1002` |
| `data[].attachments[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].attachments[].file_type` | string | ชนิดไฟล์ MIME | `"application/pdf"` |
| `data[].attachments[].extension` | string | นามสกุลไฟล์ | `"pdf"` |
| `data[].attachments[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].attachments[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data[].attachments[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1002"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-4-periods"></a>

### 7. GET `/api/public/v2/measures/4/periods`

ช่วงเวลาเปิดศูนย์ PHEOC และประกาศห้ามเผา

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `period_type` | query | integer | ไม่ | ประเภทช่วงเวลา 1 = เปิดศูนย์ PHEOC, 2 = ประกาศห้ามเผา; ค่าที่ใช้ 1, 2 | `1` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/4/periods?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/4/periods?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "period_id": 4001,
      "measure4_id": 2004,
      "period_type": 1,
      "start_date": "2026-12-01",
      "end_date": "2026-12-07",
      "activity_id": 3001,
      "prov_code": "50",
      "hosp_code": "99999",
      "year": 2569
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].period_id` | number | รหัสช่วงเวลา | `4001` |
| `data[].measure4_id` | number | รหัสระเบียนมาตรการที่ 4 | `2004` |
| `data[].period_type` | number | 1 = เปิดศูนย์ PHEOC, 2 = ประกาศห้ามเผา | `1` |
| `data[].start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `data[].end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-images"></a>

### 8. GET `/api/public/v2/images`

รายการรูปภาพประกอบมาตรการ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/images?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/images?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "upload_id": 1001,
      "measure1_id": 2001,
      "file_type": "image/jpeg",
      "extension": "jpg",
      "file_size": 1024,
      "created_at": "2026-12-01T02:00:00.000Z",
      "activity_id": 3001,
      "prov_code": "50",
      "dist_code": "5001",
      "hosp_code": "99999",
      "year": 2569,
      "image_url": "http://localhost:3000/api/public/v2/images/1001",
      "file_url": "http://localhost:3000/api/public/v2/files/1001"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `data[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].file_type` | string | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `data[].extension` | string | นามสกุลไฟล์ | `"jpg"` |
| `data[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-hotspots"></a>

### 9. GET `/api/public/v2/hotspots`

ข้อมูลจุดความร้อน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/hotspots?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/hotspots?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "hotspotid": "HOTSPOT-DEMO-001",
      "latitude": 18.79,
      "longitude": 98.98,
      "bright_ti4": 320,
      "confidence": "nominal",
      "lu_hp_name": "พื้นที่ตัวอย่าง",
      "lu_name": "พื้นที่เกษตร",
      "province_TH": "เชียงใหม่",
      "amphur_TH": "เมืองเชียงใหม่",
      "tambon_TH": "ตำบลตัวอย่าง",
      "pv_code": "50",
      "ap_code": "5001",
      "th_date": "2026-12-01",
      "th_time": "09:30:00"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].hotspotid` | string | รหัสจุดความร้อน | `"HOTSPOT-DEMO-001"` |
| `data[].latitude` | number | ละติจูด | `18.79` |
| `data[].longitude` | number | ลองจิจูด | `98.98` |
| `data[].bright_ti4` | number | ค่าความสว่างจากช่องตรวจวัด TI4 | `320` |
| `data[].confidence` | string | ระดับความเชื่อมั่นของจุดความร้อน | `"nominal"` |
| `data[].lu_hp_name` | string | ประเภทพื้นที่จุดความร้อน | `"พื้นที่ตัวอย่าง"` |
| `data[].lu_name` | string | ประเภทการใช้ประโยชน์ที่ดิน | `"พื้นที่เกษตร"` |
| `data[].province_TH` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].amphur_TH` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].tambon_TH` | string | ชื่อตำบล | `"ตำบลตัวอย่าง"` |
| `data[].pv_code` | string | รหัสจังหวัด | `"50"` |
| `data[].ap_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].th_date` | string | วันที่ตรวจพบตามเวลาไทย | `"2026-12-01"` |
| `data[].th_time` | string | เวลาที่ตรวจพบตามเวลาไทย | `"09:30:00"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-hospitals"></a>

### 10. GET `/api/public/v2/diseases/hospitals`

จำนวนผู้ป่วยแยกตามโรคและโรงพยาบาล

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `hospital_name` | query | string | ไม่ | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/hospitals?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/hospitals?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "groupname": "โรคระบบทางเดินหายใจ",
      "service_date": "2026-12-01",
      "province": "เชียงใหม่",
      "hospital_name": "หน่วยบริการตัวอย่าง",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].hospital_name` | string | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-districts"></a>

### 11. GET `/api/public/v2/diseases/districts`

จำนวนผู้ป่วยแยกตามโรคและอำเภอ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/districts?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/districts?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "groupname": "โรคระบบทางเดินหายใจ",
      "service_date": "2026-12-01",
      "province": "เชียงใหม่",
      "amphur": "เมืองเชียงใหม่",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].amphur` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-daily"></a>

### 12. GET `/api/public/v2/diseases/daily`

สถิติการรับบริการรายวันตามรหัสโรคและกลุ่มอายุ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `diagnosis` | query | string | ไม่ | รหัสวินิจฉัยโรค | `"J449"` |
| `age_group` | query | string | ไม่ | กลุ่มอายุ | `"60 ปีขึ้นไป"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/daily?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/daily?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "hospcode": "99999",
      "hosname": "หน่วยบริการตัวอย่าง",
      "provcode": "50",
      "provname": "เชียงใหม่",
      "dist_name_TH": "เมืองเชียงใหม่",
      "date_serv": "2026-12-01",
      "diagcode": "J449",
      "age_group": "60 ปีขึ้นไป",
      "total_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hosname` | string | ชื่อสถานพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_name_TH` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].date_serv` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].diagcode` | string | รหัสวินิจฉัยโรค | `"J449"` |
| `data[].age_group` | string | กลุ่มอายุ | `"60 ปีขึ้นไป"` |
| `data[].total_count` | number | ข้อมูล total_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-clusters"></a>

### 13. GET `/api/public/v2/clusters`

สรุปกลุ่มก้อนผู้ป่วยระดับหน่วยบริการ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `month` | query | integer | ไม่ | เดือน 1–12 | `12` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/clusters?page=1&limit=2&province=50&year=2026
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/clusters?page=1&limit=2&province=50&year=2026'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "yr": 2026,
      "mm": 12,
      "hospcode": "99999",
      "hosname": "หน่วยบริการตัวอย่าง",
      "province": "เชียงใหม่",
      "amphur": "เมืองเชียงใหม่",
      "groupname": "โรคระบบทางเดินหายใจ",
      "diagtype": 1,
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].yr` | number | ปี | `2026` |
| `data[].mm` | number | เดือน | `12` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hosname` | string | ชื่อสถานพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].amphur` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].diagtype` | number | ประเภทการวินิจฉัย | `1` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-supplies-catalog"></a>

### 14. GET `/api/public/v2/supplies/catalog`

บัญชีรายการเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `supply_id` | query | integer | ไม่ | รหัสเวชภัณฑ์จาก supplies/catalog | `1` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/supplies/catalog?page=1&limit=2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/supplies/catalog?page=1&limit=2'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "supplie_id": 1,
      "suppliename": "หน้ากาก N95 ตัวอย่าง",
      "supplietype": "อุปกรณ์ป้องกัน",
      "suppliecatalog": "หน้ากาก"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `data[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `data[].supplietype` | string | ประเภทเวชภัณฑ์ | `"อุปกรณ์ป้องกัน"` |
| `data[].suppliecatalog` | string | หมวดหมู่เวชภัณฑ์ | `"หน้ากาก"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-supplies-stock"></a>

### 15. GET `/api/public/v2/supplies/stock`

คงคลังเวชภัณฑ์ปัจจุบันรายหน่วยบริการ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `supply_id` | query | integer | ไม่ | รหัสเวชภัณฑ์จาก supplies/catalog | `1` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/supplies/stock?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/supplies/stock?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "hospcode": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "provcode": "50",
      "supplie_id": 1,
      "suppliename": "หน้ากาก N95 ตัวอย่าง",
      "supplietype": "อุปกรณ์ป้องกัน",
      "suppliecatalog": "หน้ากาก",
      "current_quantity": 110,
      "updated_at": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].id` | number | รหัสรายการ | `1` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `data[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `data[].supplietype` | string | ประเภทเวชภัณฑ์ | `"อุปกรณ์ป้องกัน"` |
| `data[].suppliecatalog` | string | หมวดหมู่เวชภัณฑ์ | `"หน้ากาก"` |
| `data[].current_quantity` | number | ข้อมูล current_quantity | `110` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-proactive-campaigns"></a>

### 16. GET `/api/public/v2/proactive/campaigns`

รอบกิจกรรมเฝ้าระวังเชิงรุก

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/campaigns?page=1&limit=2&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/campaigns?page=1&limit=2&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "survey_round": 1,
      "survey_date": "2026-12-01",
      "location": "สถานที่ตัวอย่าง",
      "status": "active"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].id` | number | รหัสรายการ | `1` |
| `data[].survey_round` | number | รอบกิจกรรมสำรวจ | `1` |
| `data[].survey_date` | string | วันที่สำรวจ | `"2026-12-01"` |
| `data[].location` | string | สถานที่จัดกิจกรรม | `"สถานที่ตัวอย่าง"` |
| `data[].status` | string | สถานะกิจกรรม | `"active"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-facilities"></a>

### 17. GET `/api/public/v2/facilities`

ข้อมูลที่ตั้งและประเภทสถานพยาบาล

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/facilities?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/facilities?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "hoscode": "99999",
      "hosname": "หน่วยบริการตัวอย่าง",
      "hostype": "03",
      "provcode": "50",
      "distcode": "5001",
      "subdistcode": "500101",
      "address": "เลขที่ 1",
      "road": "ถนนตัวอย่าง",
      "mu": "1",
      "postcode": "50000",
      "bed": 10,
      "level_service": "ระดับบริการตัวอย่าง"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].hoscode` | string | รหัสสถานพยาบาล | `"99999"` |
| `data[].hosname` | string | ชื่อสถานพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].hostype` | string | ประเภทสถานพยาบาล | `"03"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].distcode` | string | รหัสอำเภอ | `"5001"` |
| `data[].subdistcode` | string | รหัสตำบล | `"500101"` |
| `data[].address` | string | เลขที่หรือรายละเอียดที่อยู่หน่วยบริการ | `"เลขที่ 1"` |
| `data[].road` | string | ถนน | `"ถนนตัวอย่าง"` |
| `data[].mu` | string | หมู่ที่ | `"1"` |
| `data[].postcode` | string | รหัสไปรษณีย์ | `"50000"` |
| `data[].bed` | number | จำนวนเตียง | `10` |
| `data[].level_service` | string | ระดับบริการ | `"ระดับบริการตัวอย่าง"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-disease-groups"></a>

### 18. GET `/api/public/v2/disease-groups`

กลุ่มโรคที่ใช้กรองรายงานสุขภาพ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/disease-groups?page=1&limit=2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/disease-groups?page=1&limit=2'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "group_code": "respiratory",
      "group_name": "respiratory",
      "group_name_th": "โรคระบบทางเดินหายใจ",
      "display_order": 1
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].group_code` | string | รหัสกลุ่มโรค | `"respiratory"` |
| `data[].group_name` | string | ชื่อกลุ่มโรค | `"respiratory"` |
| `data[].group_name_th` | string | ชื่อกลุ่มโรคภาษาไทย | `"โรคระบบทางเดินหายใจ"` |
| `data[].display_order` | number | ลำดับแสดงผล | `1` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-population"></a>

### 19. GET `/api/public/v2/population`

ประชากรอ้างอิงรายจังหวัดและปี

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/population?page=1&limit=2&province=50&year=2026
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/population?page=1&limit=2&province=50&year=2026'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "year": 2026,
      "province_name": "เชียงใหม่",
      "population": 100000,
      "source": "ชุดข้อมูลประชากรตัวอย่าง",
      "updated_at": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].year` | number | ปีของข้อมูล | `2026` |
| `data[].province_name` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].population` | number | ประชากรอ้างอิง | `100000` |
| `data[].source` | string | รหัสชุดข้อมูล | `"ชุดข้อมูลประชากรตัวอย่าง"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-kpi"></a>

### 20. GET `/api/public/v2/diseases/kpi`

ตัวชี้วัด จำนวนผู้ป่วย และอัตราป่วยต่อแสนประชากร

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/kpi?page=1&limit=2&province=50&year=2026
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/kpi?page=1&limit=2&province=50&year=2026'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "year": 2026,
      "disease_group": "respiratory",
      "province_name": "เชียงใหม่",
      "total_cases": 10,
      "population_count": 100000,
      "rate_per_100k": 10,
      "last_updated": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].year` | number | ปีของข้อมูล | `2026` |
| `data[].disease_group` | string | กลุ่มโรค | `"respiratory"` |
| `data[].province_name` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].total_cases` | number | จำนวนผู้ป่วยรวม | `10` |
| `data[].population_count` | number | ประชากรที่ใช้คำนวณอัตราป่วย | `100000` |
| `data[].rate_per_100k` | number | อัตราป่วยต่อประชากรแสนคน | `10` |
| `data[].last_updated` | string | วันที่ปรับปรุงข้อมูลล่าสุด | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-monthly"></a>

### 21. GET `/api/public/v2/diseases/monthly`

สรุปจำนวนผู้ป่วยรายเดือนตามชุดข้อมูลรายงาน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `month` | query | integer | ไม่ | เดือน 1–12 | `12` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/monthly?page=1&limit=2&province=50&year=2026
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/monthly?page=1&limit=2&province=50&year=2026'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "year": 2026,
      "month": 12,
      "disease_group": "respiratory",
      "province_name": "เชียงใหม่",
      "total_cases": 10,
      "last_updated": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].year` | number | ปีของข้อมูล | `2026` |
| `data[].month` | number | เดือน 1–12 | `12` |
| `data[].disease_group` | string | กลุ่มโรค | `"respiratory"` |
| `data[].province_name` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].total_cases` | number | จำนวนผู้ป่วยรวม | `10` |
| `data[].last_updated` | string | วันที่ปรับปรุงข้อมูลล่าสุด | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-weekly"></a>

### 22. GET `/api/public/v2/diseases/weekly`

สถิติผู้ป่วยรายโรงพยาบาลสำหรับรายงานสัปดาห์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `hospital_name` | query | string | ไม่ | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/weekly?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/weekly?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "service_date": "2026-12-01",
      "province": "เชียงใหม่",
      "hospital_name": "หน่วยบริการตัวอย่าง",
      "groupname": "โรคระบบทางเดินหายใจ",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].hospital_name` | string | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-sex-age"></a>

### 23. GET `/api/public/v2/diseases/sex-age`

จำนวนผู้ป่วยแยกตามเพศและกลุ่มอายุ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `hospital_name` | query | string | ไม่ | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `sex` | query | string | ไม่ | เพศ | `"1"` |
| `age_group` | query | string | ไม่ | กลุ่มอายุ | `"60 ปีขึ้นไป"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/sex-age?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/sex-age?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "service_date": "2026-12-01",
      "province": "เชียงใหม่",
      "hospital_name": "หน่วยบริการตัวอย่าง",
      "groupname": "โรคระบบทางเดินหายใจ",
      "sex": "1",
      "age_group": "60 ปีขึ้นไป",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].hospital_name` | string | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].sex` | string | เพศ | `"1"` |
| `data[].age_group` | string | กลุ่มอายุ | `"60 ปีขึ้นไป"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-chronic"></a>

### 24. GET `/api/public/v2/diseases/chronic`

จำนวนผู้ป่วยโรคเรื้อรังแยกตามเพศ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `chronic_type` | query | string | ไม่ | ประเภทโรคเรื้อรัง | `"COPD"` |
| `sex` | query | string | ไม่ | เพศ | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/chronic?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/chronic?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "service_date": "2026-12-01",
      "province": "เชียงใหม่",
      "chronic_type": "COPD",
      "sex": "1",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].chronic_type` | string | ประเภทโรคเรื้อรัง | `"COPD"` |
| `data[].sex` | string | เพศ | `"1"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-situation"></a>

### 25. GET `/api/public/v2/situation`

สถานการณ์ฝุ่นและผู้ป่วย 4 กลุ่มโรครายวัน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/situation?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/situation?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "date": "2026-12-01",
      "province": "เชียงใหม่",
      "amphur": "เมืองเชียงใหม่",
      "pm25_value": 25.5,
      "respiratory": 10,
      "dermatitis": 2,
      "cardiovascular": 3,
      "conjunctivitis": 1,
      "updated_at": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].date` | string | วันที่ | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].amphur` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].pm25_value` | number | ค่า PM2.5 หน่วยไมโครกรัมต่อลูกบาศก์เมตร | `25.5` |
| `data[].respiratory` | number | จำนวนผู้ป่วยกลุ่มโรคทางเดินหายใจ | `10` |
| `data[].dermatitis` | number | จำนวนผู้ป่วยกลุ่มโรคผิวหนัง | `2` |
| `data[].cardiovascular` | number | จำนวนผู้ป่วยกลุ่มโรคหัวใจและหลอดเลือด | `3` |
| `data[].conjunctivitis` | number | จำนวนผู้ป่วยกลุ่มโรคเยื่อบุตาอักเสบ | `1` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-reporting-receipts"></a>

### 26. GET `/api/public/v2/reporting/receipts`

ประวัติรับรายงานระดับหน่วยบริการ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/reporting/receipts?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/reporting/receipts?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "hospcode": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "provcode": "50",
      "method": 1,
      "rec": 10,
      "send_date_time": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].id` | number | รหัสรายการ | `1` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].method` | number | วิธีส่งรายงาน | `1` |
| `data[].rec` | number | จำนวนระเบียนที่รับตามประวัติการนำเข้า | `10` |
| `data[].send_date_time` | string | วันเวลารับรายงาน | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-files"></a>

### 27. GET `/api/public/v2/files`

รายการไฟล์แนบมาตรการ ทั้งรูปภาพและ PDF

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `extension` | query | string | ไม่ | กรองนามสกุลไฟล์แนบ เช่น pdf หรือ png โดยไม่ใส่จุด; ค่าที่ใช้ jpg, jpeg, jfif, png, webp, gif, avif, pdf | `"jpg"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/files?page=1&limit=2&province=50&year=2569&extension=pdf&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/files?page=1&limit=2&province=50&year=2569&extension=pdf&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "upload_id": 1001,
      "measure1_id": 2001,
      "file_type": "application/pdf",
      "extension": "pdf",
      "file_size": 1024,
      "created_at": "2026-12-01T02:00:00.000Z",
      "activity_id": 3001,
      "prov_code": "50",
      "dist_code": "5001",
      "hosp_code": "99999",
      "year": 2569,
      "file_url": "http://localhost:3000/api/public/v2/files/1001"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `data[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].file_type` | string | ชนิดไฟล์ MIME | `"application/pdf"` |
| `data[].extension` | string | นามสกุลไฟล์ | `"pdf"` |
| `data[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-1"></a>

### 28. GET `/api/public/v2/measures/1`

การเตรียมความพร้อม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `category` | query | integer | ไม่ | รหัสประเภทกิจกรรมจาก activity-categories | `1` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/1?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/1?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "record_id": 2001,
      "activity_id": 3001,
      "activity_type": 1,
      "hosp_code": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "prov_code": "50",
      "provname": "เชียงใหม่",
      "dist_code": "5001",
      "year": 2569,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z",
      "activity_catalog": 1,
      "activity_detail": "จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5",
      "activity_date": "2026-12-01",
      "images": [
        {
          "upload_id": 1001,
          "measure1_id": 2001,
          "file_type": "image/jpeg",
          "extension": "jpg",
          "file_size": 1024,
          "image_url": "http://localhost:3000/api/public/v2/images/1001",
          "file_url": "http://localhost:3000/api/public/v2/files/1001"
        }
      ],
      "attachments": [
        {
          "upload_id": 1001,
          "measure1_id": 2001,
          "file_type": "image/jpeg",
          "extension": "jpg",
          "file_size": 1024,
          "image_url": "http://localhost:3000/api/public/v2/images/1001",
          "file_url": "http://localhost:3000/api/public/v2/files/1001"
        },
        {
          "upload_id": 1002,
          "measure1_id": 2001,
          "file_type": "application/pdf",
          "extension": "pdf",
          "file_size": 1024,
          "file_url": "http://localhost:3000/api/public/v2/files/1002"
        }
      ]
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].activity_type` | number | หมายเลขมาตรการ | `1` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].activity_catalog` | number | รหัสประเภทกิจกรรม | `1` |
| `data[].activity_detail` | string | รายละเอียดกิจกรรม | `"จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5"` |
| `data[].activity_date` | string | วันที่ดำเนินกิจกรรม | `"2026-12-01"` |
| `data[].images[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `data[].images[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].images[].file_type` | string | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `data[].images[].extension` | string | นามสกุลไฟล์ | `"jpg"` |
| `data[].images[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].images[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data[].images[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `data[].attachments[].upload_id` | number | รหัสไฟล์แนบ | `1002` |
| `data[].attachments[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data[].attachments[].file_type` | string | ชนิดไฟล์ MIME | `"application/pdf"` |
| `data[].attachments[].extension` | string | นามสกุลไฟล์ | `"pdf"` |
| `data[].attachments[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data[].attachments[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data[].attachments[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1002"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-2"></a>

### 29. GET `/api/public/v2/measures/2`

การดูแลกลุ่มเสี่ยง

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/2?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/2?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "record_id": 2001,
      "activity_id": 3001,
      "activity_type": 2,
      "hosp_code": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "prov_code": "50",
      "provname": "เชียงใหม่",
      "dist_code": "5001",
      "year": 2569,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z",
      "risk_health_info": 1,
      "risk_health_social": 1,
      "risk_child_total": 1,
      "risk_child_take_care": 1,
      "risk_older_total": 1,
      "risk_older_take_care": 1,
      "risk_pregnant_total": 1,
      "risk_pregnant_take_care": 1,
      "risk_bedridden_total": 1,
      "risk_bedridden_take_care": 1,
      "risk_heart_total": 1,
      "risk_heart_take_care": 1,
      "risk_copd_total": 1,
      "risk_copd_take_care": 1,
      "healthcare_officer": 1
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].activity_type` | number | หมายเลขมาตรการ | `2` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].risk_health_info` | number | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `data[].risk_health_social` | number | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `data[].risk_child_total` | number | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `data[].risk_child_take_care` | number | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `data[].risk_older_total` | number | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `data[].risk_older_take_care` | number | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `data[].risk_pregnant_total` | number | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `data[].risk_pregnant_take_care` | number | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `data[].risk_bedridden_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `data[].risk_bedridden_take_care` | number | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `data[].risk_heart_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `data[].risk_heart_take_care` | number | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `data[].risk_copd_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `data[].risk_copd_take_care` | number | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `data[].healthcare_officer` | number | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-3"></a>

### 30. GET `/api/public/v2/measures/3`

บริการทางการแพทย์และห้องปลอดฝุ่น

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/3?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/3?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "record_id": 2001,
      "activity_id": 3001,
      "activity_type": 3,
      "hosp_code": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "prov_code": "50",
      "provname": "เชียงใหม่",
      "dist_code": "5001",
      "year": 2569,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z",
      "pollution_clinic_total": 1,
      "pollution_clini_service": 1,
      "online_pollution_clinic_total": 1,
      "online_pollution_clini_service": 1,
      "mosquito_net_total": 1,
      "mosquito_net_service": 1,
      "nursery_dust_free_total": 1,
      "nursery_dust_free_service": 1,
      "public_health_dust_free_total": 1,
      "public_health_dust_free_service": 1,
      "office_dust_free_total": 1,
      "office_dust_free_service": 1,
      "building_dust_free_total": 1,
      "building_dust_free_service": 1,
      "other_dust_free_total": 1,
      "other_dust_free_service": 1,
      "team3_doctor_total": 1,
      "team3_doctor_service": 1,
      "mobile_doctor_total": 1,
      "mobile_doctor_service": 1,
      "civil_take_care_total": 1,
      "civil_take_care_service": 1,
      "shert_team_prov_total": 1,
      "shert_team_prov_service": 1,
      "shert_team_dist_total": 1,
      "shert_team_dist_service": 1,
      "envo_cccu_total": 1,
      "envo_cccu_service": 1,
      "n95_mask_give_civil": 1,
      "surgical_mask_give_civil": 1,
      "n95_mask_give_child": 1,
      "surgical_mask_give_child": 1,
      "n95_mask_give_older": 1,
      "surgical_mask_give_older": 1,
      "n95_mask_give_pregnant": 1,
      "surgical_mask_give_pregnant": 1,
      "n95_mask_give_bedridden": 1,
      "surgical_mask_give_bedridden": 1,
      "n95_mask_give_sick": 1,
      "surgical_mask_give_sick": 1,
      "n95_mask_give_heart": 1,
      "surgical_mask_give_heart": 1,
      "n95_mask_give_copd": 1,
      "surgical_mask_give_copd": 1,
      "sky_doctor": 1,
      "ambulance": 1
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].activity_type` | number | หมายเลขมาตรการ | `3` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].pollution_clinic_total` | number | คลินิกมลพิษ (แห่ง) | `1` |
| `data[].pollution_clini_service` | number | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `data[].online_pollution_clinic_total` | number | คลินิกออนไลน์ (แห่ง) | `1` |
| `data[].online_pollution_clini_service` | number | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `data[].mosquito_net_total` | number | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `data[].mosquito_net_service` | number | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `data[].nursery_dust_free_total` | number | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `data[].nursery_dust_free_service` | number | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `data[].public_health_dust_free_total` | number | หน่วยงานราชการ (ห้อง) | `1` |
| `data[].public_health_dust_free_service` | number | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `data[].office_dust_free_total` | number | อาคารสำนักงาน (ห้อง) | `1` |
| `data[].office_dust_free_service` | number | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `data[].building_dust_free_total` | number | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `data[].building_dust_free_service` | number | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data[].other_dust_free_total` | number | สถานที่อื่นๆ (ห้อง) | `1` |
| `data[].other_dust_free_service` | number | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data[].team3_doctor_total` | number | ทีม 3 หมอ (ทีม) | `1` |
| `data[].team3_doctor_service` | number | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `data[].mobile_doctor_total` | number | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `data[].mobile_doctor_service` | number | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `data[].civil_take_care_total` | number | ทีมดูแลประชาชน (ทีม) | `1` |
| `data[].civil_take_care_service` | number | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `data[].shert_team_prov_total` | number | SHERT จังหวัด (ทีม) | `1` |
| `data[].shert_team_prov_service` | number | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `data[].shert_team_dist_total` | number | SHERT อำเภอ (ทีม) | `1` |
| `data[].shert_team_dist_service` | number | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `data[].envo_cccu_total` | number | EnvOcc CU (ทีม) | `1` |
| `data[].envo_cccu_service` | number | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `data[].n95_mask_give_civil` | number | ประชาชน (N95) | `1` |
| `data[].surgical_mask_give_civil` | number | ประชาชน (Surgical) | `1` |
| `data[].n95_mask_give_child` | number | เด็กเล็ก (N95) | `1` |
| `data[].surgical_mask_give_child` | number | เด็กเล็ก (Surgical) | `1` |
| `data[].n95_mask_give_older` | number | ผู้สูงอายุ (N95) | `1` |
| `data[].surgical_mask_give_older` | number | ผู้สูงอายุ (Surgical) | `1` |
| `data[].n95_mask_give_pregnant` | number | หญิงตั้งครรภ์ (N95) | `1` |
| `data[].surgical_mask_give_pregnant` | number | หญิงตั้งครรภ์ (Surgical) | `1` |
| `data[].n95_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (N95) | `1` |
| `data[].surgical_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `data[].n95_mask_give_sick` | number | ผู้มีโรคประจำตัว (N95) | `1` |
| `data[].surgical_mask_give_sick` | number | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `data[].n95_mask_give_heart` | number | โรคหัวใจ (N95) | `1` |
| `data[].surgical_mask_give_heart` | number | โรคหัวใจ (Surgical) | `1` |
| `data[].n95_mask_give_copd` | number | โรคทางเดินหายใจ (N95) | `1` |
| `data[].surgical_mask_give_copd` | number | โรคทางเดินหายใจ (Surgical) | `1` |
| `data[].sky_doctor` | number | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `data[].ambulance` | number | จำนวนรถพยาบาลตามแบบรายงาน | `1` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-4"></a>

### 31. GET `/api/public/v2/measures/4`

การจัดการสถานการณ์และบังคับใช้กฎหมาย

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `activity_id` | query | integer | ไม่ | รหัสกิจกรรมหลัก activity_id | `3001` |
| `measure_type` | query | integer | ไม่ | หมายเลขมาตรการ 1–4 | `1` |
| `record_id` | query | integer | ไม่ | รหัสระเบียนมาตรการ เช่น measure1_id ซึ่งต่างจาก activity_id | `2001` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `search` | query | string | ไม่ | ค้นหาบางส่วนของชื่อหรือรายละเอียดในชุดข้อมูลนั้น | `"กิจกรรม"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/4?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/4?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "record_id": 2001,
      "activity_id": 3001,
      "activity_type": 4,
      "hosp_code": "99999",
      "hospname": "หน่วยบริการตัวอย่าง",
      "prov_code": "50",
      "provname": "เชียงใหม่",
      "dist_code": "5001",
      "year": 2569,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z",
      "open_pheoc_date": "2026-12-01",
      "close_pheoc_date": null,
      "open_dont_burn_date": "2026-12-01",
      "close_dont_burn_date": null,
      "law_enforcement": 1
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data[].activity_type` | number | หมายเลขมาตรการ | `4` |
| `data[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data[].year` | number | ปีของข้อมูล | `2569` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].open_pheoc_date` | string | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `data[].close_pheoc_date` | null | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `data[].open_dont_burn_date` | string | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `data[].close_dont_burn_date` | null | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `data[].law_enforcement` | number | ข้อมูล law_enforcement | `1` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-1-id"></a>

### 32. GET `/api/public/v2/measures/1/{id}`

รายละเอียดมาตรการที่ 1 ตามรหัสระเบียน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส measure1_id ไม่ใช่ activity_id | `2001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/1/2001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/1/2001'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": {
    "record_id": 2001,
    "activity_id": 3001,
    "activity_type": 1,
    "hosp_code": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "prov_code": "50",
    "provname": "เชียงใหม่",
    "dist_code": "5001",
    "year": 2569,
    "created_at": "2026-12-01T02:00:00.000Z",
    "updated_at": "2026-12-01T02:00:00.000Z",
    "activity_catalog": 1,
    "activity_detail": "จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5",
    "activity_date": "2026-12-01",
    "images": [
      {
        "upload_id": 1001,
        "measure1_id": 2001,
        "file_type": "image/jpeg",
        "extension": "jpg",
        "file_size": 1024,
        "image_url": "http://localhost:3000/api/public/v2/images/1001",
        "file_url": "http://localhost:3000/api/public/v2/files/1001"
      }
    ],
    "attachments": [
      {
        "upload_id": 1001,
        "measure1_id": 2001,
        "file_type": "image/jpeg",
        "extension": "jpg",
        "file_size": 1024,
        "image_url": "http://localhost:3000/api/public/v2/images/1001",
        "file_url": "http://localhost:3000/api/public/v2/files/1001"
      },
      {
        "upload_id": 1002,
        "measure1_id": 2001,
        "file_type": "application/pdf",
        "extension": "pdf",
        "file_size": 1024,
        "file_url": "http://localhost:3000/api/public/v2/files/1002"
      }
    ]
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data.record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data.activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data.activity_type` | number | หมายเลขมาตรการ | `1` |
| `data.hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data.hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data.prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data.year` | number | ปีของข้อมูล | `2569` |
| `data.created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data.updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data.activity_catalog` | number | รหัสประเภทกิจกรรม | `1` |
| `data.activity_detail` | string | รายละเอียดกิจกรรม | `"จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5"` |
| `data.activity_date` | string | วันที่ดำเนินกิจกรรม | `"2026-12-01"` |
| `data.images[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `data.images[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data.images[].file_type` | string | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `data.images[].extension` | string | นามสกุลไฟล์ | `"jpg"` |
| `data.images[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data.images[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data.images[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `data.attachments[].upload_id` | number | รหัสไฟล์แนบ | `1002` |
| `data.attachments[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `data.attachments[].file_type` | string | ชนิดไฟล์ MIME | `"application/pdf"` |
| `data.attachments[].extension` | string | นามสกุลไฟล์ | `"pdf"` |
| `data.attachments[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `data.attachments[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |
| `data.attachments[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1002"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-2-id"></a>

### 33. GET `/api/public/v2/measures/2/{id}`

รายละเอียดมาตรการที่ 2 ตามรหัสระเบียน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส measure2_id ไม่ใช่ activity_id | `2001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/2/2001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/2/2001'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": {
    "record_id": 2001,
    "activity_id": 3001,
    "activity_type": 2,
    "hosp_code": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "prov_code": "50",
    "provname": "เชียงใหม่",
    "dist_code": "5001",
    "year": 2569,
    "created_at": "2026-12-01T02:00:00.000Z",
    "updated_at": "2026-12-01T02:00:00.000Z",
    "risk_health_info": 1,
    "risk_health_social": 1,
    "risk_child_total": 1,
    "risk_child_take_care": 1,
    "risk_older_total": 1,
    "risk_older_take_care": 1,
    "risk_pregnant_total": 1,
    "risk_pregnant_take_care": 1,
    "risk_bedridden_total": 1,
    "risk_bedridden_take_care": 1,
    "risk_heart_total": 1,
    "risk_heart_take_care": 1,
    "risk_copd_total": 1,
    "risk_copd_take_care": 1,
    "healthcare_officer": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data.record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data.activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data.activity_type` | number | หมายเลขมาตรการ | `2` |
| `data.hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data.hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data.prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data.year` | number | ปีของข้อมูล | `2569` |
| `data.created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data.updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data.risk_health_info` | number | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `data.risk_health_social` | number | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `data.risk_child_total` | number | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `data.risk_child_take_care` | number | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `data.risk_older_total` | number | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `data.risk_older_take_care` | number | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `data.risk_pregnant_total` | number | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `data.risk_pregnant_take_care` | number | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `data.risk_bedridden_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `data.risk_bedridden_take_care` | number | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `data.risk_heart_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `data.risk_heart_take_care` | number | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `data.risk_copd_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `data.risk_copd_take_care` | number | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `data.healthcare_officer` | number | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-3-id"></a>

### 34. GET `/api/public/v2/measures/3/{id}`

รายละเอียดมาตรการที่ 3 ตามรหัสระเบียน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส measure3_id ไม่ใช่ activity_id | `2001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/3/2001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/3/2001'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": {
    "record_id": 2001,
    "activity_id": 3001,
    "activity_type": 3,
    "hosp_code": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "prov_code": "50",
    "provname": "เชียงใหม่",
    "dist_code": "5001",
    "year": 2569,
    "created_at": "2026-12-01T02:00:00.000Z",
    "updated_at": "2026-12-01T02:00:00.000Z",
    "pollution_clinic_total": 1,
    "pollution_clini_service": 1,
    "online_pollution_clinic_total": 1,
    "online_pollution_clini_service": 1,
    "mosquito_net_total": 1,
    "mosquito_net_service": 1,
    "nursery_dust_free_total": 1,
    "nursery_dust_free_service": 1,
    "public_health_dust_free_total": 1,
    "public_health_dust_free_service": 1,
    "office_dust_free_total": 1,
    "office_dust_free_service": 1,
    "building_dust_free_total": 1,
    "building_dust_free_service": 1,
    "other_dust_free_total": 1,
    "other_dust_free_service": 1,
    "team3_doctor_total": 1,
    "team3_doctor_service": 1,
    "mobile_doctor_total": 1,
    "mobile_doctor_service": 1,
    "civil_take_care_total": 1,
    "civil_take_care_service": 1,
    "shert_team_prov_total": 1,
    "shert_team_prov_service": 1,
    "shert_team_dist_total": 1,
    "shert_team_dist_service": 1,
    "envo_cccu_total": 1,
    "envo_cccu_service": 1,
    "n95_mask_give_civil": 1,
    "surgical_mask_give_civil": 1,
    "n95_mask_give_child": 1,
    "surgical_mask_give_child": 1,
    "n95_mask_give_older": 1,
    "surgical_mask_give_older": 1,
    "n95_mask_give_pregnant": 1,
    "surgical_mask_give_pregnant": 1,
    "n95_mask_give_bedridden": 1,
    "surgical_mask_give_bedridden": 1,
    "n95_mask_give_sick": 1,
    "surgical_mask_give_sick": 1,
    "n95_mask_give_heart": 1,
    "surgical_mask_give_heart": 1,
    "n95_mask_give_copd": 1,
    "surgical_mask_give_copd": 1,
    "sky_doctor": 1,
    "ambulance": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data.record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data.activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data.activity_type` | number | หมายเลขมาตรการ | `3` |
| `data.hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data.hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data.prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data.year` | number | ปีของข้อมูล | `2569` |
| `data.created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data.updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data.pollution_clinic_total` | number | คลินิกมลพิษ (แห่ง) | `1` |
| `data.pollution_clini_service` | number | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `data.online_pollution_clinic_total` | number | คลินิกออนไลน์ (แห่ง) | `1` |
| `data.online_pollution_clini_service` | number | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `data.mosquito_net_total` | number | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `data.mosquito_net_service` | number | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `data.nursery_dust_free_total` | number | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `data.nursery_dust_free_service` | number | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `data.public_health_dust_free_total` | number | หน่วยงานราชการ (ห้อง) | `1` |
| `data.public_health_dust_free_service` | number | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `data.office_dust_free_total` | number | อาคารสำนักงาน (ห้อง) | `1` |
| `data.office_dust_free_service` | number | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `data.building_dust_free_total` | number | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `data.building_dust_free_service` | number | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data.other_dust_free_total` | number | สถานที่อื่นๆ (ห้อง) | `1` |
| `data.other_dust_free_service` | number | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data.team3_doctor_total` | number | ทีม 3 หมอ (ทีม) | `1` |
| `data.team3_doctor_service` | number | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `data.mobile_doctor_total` | number | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `data.mobile_doctor_service` | number | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `data.civil_take_care_total` | number | ทีมดูแลประชาชน (ทีม) | `1` |
| `data.civil_take_care_service` | number | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `data.shert_team_prov_total` | number | SHERT จังหวัด (ทีม) | `1` |
| `data.shert_team_prov_service` | number | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `data.shert_team_dist_total` | number | SHERT อำเภอ (ทีม) | `1` |
| `data.shert_team_dist_service` | number | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `data.envo_cccu_total` | number | EnvOcc CU (ทีม) | `1` |
| `data.envo_cccu_service` | number | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `data.n95_mask_give_civil` | number | ประชาชน (N95) | `1` |
| `data.surgical_mask_give_civil` | number | ประชาชน (Surgical) | `1` |
| `data.n95_mask_give_child` | number | เด็กเล็ก (N95) | `1` |
| `data.surgical_mask_give_child` | number | เด็กเล็ก (Surgical) | `1` |
| `data.n95_mask_give_older` | number | ผู้สูงอายุ (N95) | `1` |
| `data.surgical_mask_give_older` | number | ผู้สูงอายุ (Surgical) | `1` |
| `data.n95_mask_give_pregnant` | number | หญิงตั้งครรภ์ (N95) | `1` |
| `data.surgical_mask_give_pregnant` | number | หญิงตั้งครรภ์ (Surgical) | `1` |
| `data.n95_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (N95) | `1` |
| `data.surgical_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `data.n95_mask_give_sick` | number | ผู้มีโรคประจำตัว (N95) | `1` |
| `data.surgical_mask_give_sick` | number | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `data.n95_mask_give_heart` | number | โรคหัวใจ (N95) | `1` |
| `data.surgical_mask_give_heart` | number | โรคหัวใจ (Surgical) | `1` |
| `data.n95_mask_give_copd` | number | โรคทางเดินหายใจ (N95) | `1` |
| `data.surgical_mask_give_copd` | number | โรคทางเดินหายใจ (Surgical) | `1` |
| `data.sky_doctor` | number | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `data.ambulance` | number | จำนวนรถพยาบาลตามแบบรายงาน | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-4-id"></a>

### 35. GET `/api/public/v2/measures/4/{id}`

รายละเอียดมาตรการที่ 4 ตามรหัสระเบียน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส measure4_id ไม่ใช่ activity_id | `2001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/4/2001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/4/2001'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": {
    "record_id": 2001,
    "activity_id": 3001,
    "activity_type": 4,
    "hosp_code": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "prov_code": "50",
    "provname": "เชียงใหม่",
    "dist_code": "5001",
    "year": 2569,
    "created_at": "2026-12-01T02:00:00.000Z",
    "updated_at": "2026-12-01T02:00:00.000Z",
    "open_pheoc_date": "2026-12-01",
    "close_pheoc_date": null,
    "open_dont_burn_date": "2026-12-01",
    "close_dont_burn_date": null,
    "law_enforcement": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data.record_id` | number | รหัสระเบียนมาตรการ | `2001` |
| `data.activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `data.activity_type` | number | หมายเลขมาตรการ | `4` |
| `data.hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `data.hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `data.prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.dist_code` | string | รหัสอำเภอ | `"5001"` |
| `data.year` | number | ปีของข้อมูล | `2569` |
| `data.created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data.updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `data.open_pheoc_date` | string | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `data.close_pheoc_date` | null | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `data.open_dont_burn_date` | string | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `data.close_dont_burn_date` | null | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `data.law_enforcement` | number | ข้อมูล law_enforcement | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-measures-summary"></a>

### 36. GET `/api/public/v2/measures/summary`

สรุปมาตรการทั้ง 4 แยกจังหวัดและปี

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district` | query | string | ไม่ | รหัสอำเภอ 4 หลัก เช่น 5001 | `"5001"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `year` | query | integer | ไม่ | ปีของข้อมูล รองรับ ค.ศ. หรือ พ.ศ. โดยไม่แปลงให้อัตโนมัติ | `2569` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/measures/summary?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/measures/summary?page=1&limit=2&province=50&year=2569&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": {
    "measure1": {
      "data": [
        {
          "prov_code": "50",
          "provname": "เชียงใหม่",
          "year": 2569,
          "record_count": 1
        }
      ],
      "pagination": {
        "total": 1,
        "current_page": 1,
        "per_page": 2,
        "last_page": 1
      }
    },
    "measure2": {
      "data": [
        {
          "prov_code": "50",
          "provname": "เชียงใหม่",
          "year": 2569,
          "record_count": 1,
          "risk_health_info": 1,
          "risk_health_social": 1,
          "risk_child_total": 1,
          "risk_child_take_care": 1,
          "risk_older_total": 1,
          "risk_older_take_care": 1,
          "risk_pregnant_total": 1,
          "risk_pregnant_take_care": 1,
          "risk_bedridden_total": 1,
          "risk_bedridden_take_care": 1,
          "risk_heart_total": 1,
          "risk_heart_take_care": 1,
          "risk_copd_total": 1,
          "risk_copd_take_care": 1,
          "healthcare_officer": 1
        }
      ],
      "pagination": {
        "total": 1,
        "current_page": 1,
        "per_page": 2,
        "last_page": 1
      }
    },
    "measure3": {
      "data": [
        {
          "prov_code": "50",
          "provname": "เชียงใหม่",
          "year": 2569,
          "record_count": 1,
          "pollution_clinic_total": 1,
          "pollution_clini_service": 1,
          "online_pollution_clinic_total": 1,
          "online_pollution_clini_service": 1,
          "mosquito_net_total": 1,
          "mosquito_net_service": 1,
          "nursery_dust_free_total": 1,
          "nursery_dust_free_service": 1,
          "public_health_dust_free_total": 1,
          "public_health_dust_free_service": 1,
          "office_dust_free_total": 1,
          "office_dust_free_service": 1,
          "building_dust_free_total": 1,
          "building_dust_free_service": 1,
          "other_dust_free_total": 1,
          "other_dust_free_service": 1,
          "team3_doctor_total": 1,
          "team3_doctor_service": 1,
          "mobile_doctor_total": 1,
          "mobile_doctor_service": 1,
          "civil_take_care_total": 1,
          "civil_take_care_service": 1,
          "shert_team_prov_total": 1,
          "shert_team_prov_service": 1,
          "shert_team_dist_total": 1,
          "shert_team_dist_service": 1,
          "envo_cccu_total": 1,
          "envo_cccu_service": 1,
          "n95_mask_give_civil": 1,
          "surgical_mask_give_civil": 1,
          "n95_mask_give_child": 1,
          "surgical_mask_give_child": 1,
          "n95_mask_give_older": 1,
          "surgical_mask_give_older": 1,
          "n95_mask_give_pregnant": 1,
          "surgical_mask_give_pregnant": 1,
          "n95_mask_give_bedridden": 1,
          "surgical_mask_give_bedridden": 1,
          "n95_mask_give_sick": 1,
          "surgical_mask_give_sick": 1,
          "n95_mask_give_heart": 1,
          "surgical_mask_give_heart": 1,
          "n95_mask_give_copd": 1,
          "surgical_mask_give_copd": 1,
          "sky_doctor": 1,
          "ambulance": 1
        }
      ],
      "pagination": {
        "total": 1,
        "current_page": 1,
        "per_page": 2,
        "last_page": 1
      }
    },
    "measure4": {
      "data": [
        {
          "prov_code": "50",
          "provname": "เชียงใหม่",
          "year": 2569,
          "record_count": 1,
          "law_enforcement": 1
        }
      ],
      "pagination": {
        "total": 1,
        "current_page": 1,
        "per_page": 2,
        "last_page": 1
      }
    }
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data.measure1.data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.measure1.data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.measure1.data[].year` | number | ปีของข้อมูล | `2569` |
| `data.measure1.data[].record_count` | number | จำนวนระเบียนมาตรการ | `1` |
| `data.measure1.pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `data.measure1.pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `data.measure1.pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `data.measure1.pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `data.measure2.data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.measure2.data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.measure2.data[].year` | number | ปีของข้อมูล | `2569` |
| `data.measure2.data[].record_count` | number | จำนวนระเบียนมาตรการ | `1` |
| `data.measure2.data[].risk_health_info` | number | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `data.measure2.data[].risk_health_social` | number | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `data.measure2.data[].risk_child_total` | number | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `data.measure2.data[].risk_child_take_care` | number | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].risk_older_total` | number | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `data.measure2.data[].risk_older_take_care` | number | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].risk_pregnant_total` | number | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `data.measure2.data[].risk_pregnant_take_care` | number | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].risk_bedridden_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `data.measure2.data[].risk_bedridden_take_care` | number | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].risk_heart_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `data.measure2.data[].risk_heart_take_care` | number | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].risk_copd_total` | number | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `data.measure2.data[].risk_copd_take_care` | number | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `data.measure2.data[].healthcare_officer` | number | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |
| `data.measure2.pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `data.measure2.pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `data.measure2.pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `data.measure2.pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `data.measure3.data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.measure3.data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.measure3.data[].year` | number | ปีของข้อมูล | `2569` |
| `data.measure3.data[].record_count` | number | จำนวนระเบียนมาตรการ | `1` |
| `data.measure3.data[].pollution_clinic_total` | number | คลินิกมลพิษ (แห่ง) | `1` |
| `data.measure3.data[].pollution_clini_service` | number | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].online_pollution_clinic_total` | number | คลินิกออนไลน์ (แห่ง) | `1` |
| `data.measure3.data[].online_pollution_clini_service` | number | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].mosquito_net_total` | number | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `data.measure3.data[].mosquito_net_service` | number | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `data.measure3.data[].nursery_dust_free_total` | number | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `data.measure3.data[].nursery_dust_free_service` | number | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].public_health_dust_free_total` | number | หน่วยงานราชการ (ห้อง) | `1` |
| `data.measure3.data[].public_health_dust_free_service` | number | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].office_dust_free_total` | number | อาคารสำนักงาน (ห้อง) | `1` |
| `data.measure3.data[].office_dust_free_service` | number | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].building_dust_free_total` | number | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `data.measure3.data[].building_dust_free_service` | number | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].other_dust_free_total` | number | สถานที่อื่นๆ (ห้อง) | `1` |
| `data.measure3.data[].other_dust_free_service` | number | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `data.measure3.data[].team3_doctor_total` | number | ทีม 3 หมอ (ทีม) | `1` |
| `data.measure3.data[].team3_doctor_service` | number | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].mobile_doctor_total` | number | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `data.measure3.data[].mobile_doctor_service` | number | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].civil_take_care_total` | number | ทีมดูแลประชาชน (ทีม) | `1` |
| `data.measure3.data[].civil_take_care_service` | number | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].shert_team_prov_total` | number | SHERT จังหวัด (ทีม) | `1` |
| `data.measure3.data[].shert_team_prov_service` | number | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].shert_team_dist_total` | number | SHERT อำเภอ (ทีม) | `1` |
| `data.measure3.data[].shert_team_dist_service` | number | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].envo_cccu_total` | number | EnvOcc CU (ทีม) | `1` |
| `data.measure3.data[].envo_cccu_service` | number | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `data.measure3.data[].n95_mask_give_civil` | number | ประชาชน (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_civil` | number | ประชาชน (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_child` | number | เด็กเล็ก (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_child` | number | เด็กเล็ก (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_older` | number | ผู้สูงอายุ (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_older` | number | ผู้สูงอายุ (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_pregnant` | number | หญิงตั้งครรภ์ (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_pregnant` | number | หญิงตั้งครรภ์ (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_bedridden` | number | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_sick` | number | ผู้มีโรคประจำตัว (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_sick` | number | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_heart` | number | โรคหัวใจ (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_heart` | number | โรคหัวใจ (Surgical) | `1` |
| `data.measure3.data[].n95_mask_give_copd` | number | โรคทางเดินหายใจ (N95) | `1` |
| `data.measure3.data[].surgical_mask_give_copd` | number | โรคทางเดินหายใจ (Surgical) | `1` |
| `data.measure3.data[].sky_doctor` | number | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `data.measure3.data[].ambulance` | number | จำนวนรถพยาบาลตามแบบรายงาน | `1` |
| `data.measure3.pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `data.measure3.pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `data.measure3.pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `data.measure3.pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `data.measure4.data[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `data.measure4.data[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data.measure4.data[].year` | number | ปีของข้อมูล | `2569` |
| `data.measure4.data[].record_count` | number | จำนวนระเบียนมาตรการ | `1` |
| `data.measure4.data[].law_enforcement` | number | ข้อมูล law_enforcement | `1` |
| `data.measure4.pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `data.measure4.pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `data.measure4.pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `data.measure4.pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-diseases-summary"></a>

### 37. GET `/api/public/v2/diseases/summary`

สรุปจำนวนผู้ป่วยแยกจังหวัด กลุ่มโรค และช่วงเวลา

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `disease` | query | string | ไม่ | ชื่อกลุ่มโรค | `"โรคระบบทางเดินหายใจ"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `grain` | query | string | ไม่ | หน่วยเวลารายวัน สัปดาห์ ISO เดือน หรือปี สำหรับสรุปผู้ป่วย; ค่าเริ่มต้น "day"; ค่าที่ใช้ day, week, month, year | `"day"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/diseases/summary?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&grain=day
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/diseases/summary?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&grain=day'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "period": "2026-12-01",
      "province": "เชียงใหม่",
      "groupname": "โรคระบบทางเดินหายใจ",
      "patient_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  },
  "grain": "day"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].period` | string | ช่วงเวลาที่รวมข้อมูล | `"2026-12-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `data[].patient_count` | number | ข้อมูล patient_count | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `grain` | string | ข้อมูล grain | `"day"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-supplies-summary"></a>

### 38. GET `/api/public/v2/supplies/summary`

สรุปยอดคงคลังเวชภัณฑ์รายจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `hospital` | query | string | ไม่ | รหัสหน่วยบริการ 5–9 หลัก | `"99999"` |
| `supply_id` | query | integer | ไม่ | รหัสเวชภัณฑ์จาก supplies/catalog | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/supplies/summary?page=1&limit=2&province=50
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/supplies/summary?page=1&limit=2&province=50'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "provcode": "50",
      "supplie_id": 1,
      "suppliename": "หน้ากาก N95 ตัวอย่าง",
      "current_quantity": 110,
      "hospital_count": 1,
      "updated_at": "2026-12-01T02:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `data[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `data[].current_quantity` | number | ข้อมูล current_quantity | `110` |
| `data[].hospital_count` | number | จำนวนหน่วยบริการ | `1` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-pm25"></a>

### 39. GET `/api/public/v2/pm25`

ข้อมูลการตรวจวัด PM2.5

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `source` | query | string | ไม่ | รหัสชุดข้อมูลที่ต้องการ คั่นหลายค่าด้วยจุลภาค | `"air4thai,dustboy,ntaqhi,gistda"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/pm25?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&source=air4thai%2Cdustboy
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/pm25?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&source=air4thai%2Cdustboy'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "source": "air4thai",
      "station_id": "STATION-DEMO-01",
      "province": "เชียงใหม่",
      "district": "เมืองเชียงใหม่",
      "date": "2026-12-01",
      "pm25": 25.5,
      "latitude": 18.79,
      "longitude": 98.98
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  },
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "sources": [
    "air4thai",
    "dustboy"
  ]
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].source` | string | รหัสชุดข้อมูล | `"air4thai"` |
| `data[].station_id` | string | รหัสจุดตรวจวัดหรือพื้นที่ | `"STATION-DEMO-01"` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].district` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].date` | string | วันที่ | `"2026-12-01"` |
| `data[].pm25` | number | ค่า PM2.5 หน่วย µg/m³ | `25.5` |
| `data[].latitude` | number | ละติจูด | `18.79` |
| `data[].longitude` | number | ลองจิจูด | `98.98` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `sources[]` | string | ข้อมูล sources | `"dustboy"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-pm25-summary"></a>

### 40. GET `/api/public/v2/pm25/summary`

ค่าเฉลี่ย ต่ำสุด และสูงสุดของ PM2.5 รายอำเภอต่อวัน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `district_name` | query | string | ไม่ | ชื่ออำเภอ เช่น เมืองเชียงใหม่ (PM2.5 ปรับชื่อ เมือง เป็น เมือง ตามด้วยชื่อจังหวัด) | `"เมืองเชียงใหม่"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |
| `source` | query | string | ไม่ | รหัสชุดข้อมูลที่ต้องการ คั่นหลายค่าด้วยจุลภาค | `"air4thai,dustboy,ntaqhi,gistda"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/pm25/summary?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&source=air4thai%2Cdustboy
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/pm25/summary?page=1&limit=2&province=50&start_date=2026-12-01&end_date=2026-12-07&source=air4thai%2Cdustboy'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province": "เชียงใหม่",
      "district": "เมืองเชียงใหม่",
      "date": "2026-12-01",
      "point_count": 2,
      "pm25_mean": 25.5,
      "pm25_min": 20,
      "pm25_max": 31
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  },
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "sources": [
    "air4thai",
    "dustboy"
  ],
  "calculation": "ค่าเฉลี่ยเลขคณิตจากจุดตรวจวัดที่เลือก ไม่ตัดค่าผิดปกติ"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `data[].district` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `data[].date` | string | วันที่ | `"2026-12-01"` |
| `data[].point_count` | number | จำนวนจุดตรวจวัด | `2` |
| `data[].pm25_mean` | number | ค่าเฉลี่ย PM2.5 | `25.5` |
| `data[].pm25_min` | number | ค่า PM2.5 ต่ำสุด | `20` |
| `data[].pm25_max` | number | ค่า PM2.5 สูงสุด | `31` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `sources[]` | string | ข้อมูล sources | `"dustboy"` |
| `calculation` | string | ข้อมูล calculation | `"ค่าเฉลี่ยเลขคณิตจากจุดตรวจวัดที่เลือก ไม่ตัดค่าผิดปกติ"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-images-id"></a>

### 41. GET `/api/public/v2/images/{id}`

เปิดรูปภาพหรือ PDF ตามรหัสไฟล์แนบ รุ่น 2

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส upload_id จาก files, images หรือ attachments ของมาตรการ 1 | `1001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/images/1001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/images/1001' --header 'Accept: image/jpeg' --output 'activity-example.jpg'
```


**Request body:** ไม่มี

**ตัวอย่างรับ PDF**

ใช้รหัสไฟล์รูปภาพสำหรับตัวอย่างแรก และรหัสไฟล์ PDF สำหรับตัวอย่างนี้


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/images/1002' --header 'Accept: application/pdf' --output 'report-example.pdf'
```


**ตัวอย่างไฟล์รูปภาพ JPEG — HTTP 200**


```http
HTTP/1.1 200 OK
Content-Type: image/jpeg
Content-Disposition: inline; filename*=UTF-8''file-1001.jpg

<ข้อมูลไบนารีของไฟล์>
```


**ตัวอย่างไฟล์ PDF — HTTP 200**


```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: inline; filename*=UTF-8''file-1002.pdf
Content-Description: File Transfer

<ข้อมูลไบนารีของไฟล์>
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่พบไฟล์ — HTTP 404**


```json
{
  "success": false,
  "message": "ไม่พบไฟล์แนบมาตรการ"
}
```


<a id="get-api-public-v2-files-id"></a>

### 42. GET `/api/public/v2/files/{id}`

เปิดไฟล์แนบมาตรการ รูปภาพหรือ PDF

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัส upload_id จากรายการ files หรือ attachments ของมาตรการ 1 | `1001` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/files/1001
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/files/1001' --header 'Accept: image/jpeg' --output 'activity-example.jpg'
```


**Request body:** ไม่มี

**ตัวอย่างรับ PDF**

ใช้รหัสไฟล์รูปภาพสำหรับตัวอย่างแรก และรหัสไฟล์ PDF สำหรับตัวอย่างนี้


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/files/1002' --header 'Accept: application/pdf' --output 'report-example.pdf'
```


**ตัวอย่างไฟล์รูปภาพ JPEG — HTTP 200**


```http
HTTP/1.1 200 OK
Content-Type: image/jpeg
Content-Disposition: inline; filename*=UTF-8''file-1001.jpg

<ข้อมูลไบนารีของไฟล์>
```


**ตัวอย่างไฟล์ PDF — HTTP 200**


```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: inline; filename*=UTF-8''file-1002.pdf
Content-Description: File Transfer

<ข้อมูลไบนารีของไฟล์>
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่พบไฟล์ — HTTP 404**


```json
{
  "success": false,
  "message": "ไม่พบไฟล์แนบมาตรการ"
}
```


<a id="get-api-public-v2-proactive-summary"></a>

### 43. GET `/api/public/v2/proactive/summary`

สรุปการเฝ้าระวังเชิงรุก: จำนวนผู้ตอบและผู้มีอาการจาก PM2.5

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/summary?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/summary?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "survey_round": 1,
      "survey_count": 10,
      "pm25_illness_count": 2
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].survey_round` | number | รอบกิจกรรมสำรวจ | `1` |
| `data[].survey_count` | number | จำนวนผู้ตอบ | `10` |
| `data[].pm25_illness_count` | number | จำนวนผู้ตอบที่มีอาการจาก PM2.5 | `2` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-proactive-symptoms"></a>

### 44. GET `/api/public/v2/proactive/symptoms`

สรุปการเฝ้าระวังเชิงรุก: อาการผิดปกติ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/symptoms?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/symptoms?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "symptom_code": "SYMPTOM_DEMO",
      "survey_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].symptom_code` | string | รหัสอาการ | `"SYMPTOM_DEMO"` |
| `data[].survey_count` | number | จำนวนผู้ตอบ | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-proactive-chronic"></a>

### 45. GET `/api/public/v2/proactive/chronic`

สรุปการเฝ้าระวังเชิงรุก: โรคประจำตัว

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/chronic?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/chronic?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "disease_code": "DISEASE_DEMO",
      "survey_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].disease_code` | string | รหัสโรค | `"DISEASE_DEMO"` |
| `data[].survey_count` | number | จำนวนผู้ตอบ | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-proactive-behaviors"></a>

### 46. GET `/api/public/v2/proactive/behaviors`

สรุปการเฝ้าระวังเชิงรุก: พฤติกรรมป้องกันตนเอง

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/behaviors?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/behaviors?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "behavior_code": "BEHAVIOR_DEMO",
      "frequency": "เป็นประจำ",
      "survey_count": 10
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].behavior_code` | string | รหัสพฤติกรรม | `"BEHAVIOR_DEMO"` |
| `data[].frequency` | string | ความถี่ | `"เป็นประจำ"` |
| `data[].survey_count` | number | จำนวนผู้ตอบ | `10` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


<a id="get-api-public-v2-proactive-services"></a>

### 47. GET `/api/public/v2/proactive/services`

สรุปการเฝ้าระวังเชิงรุก: การใช้บริการและรับอุปกรณ์ป้องกัน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า เริ่มจาก 1; ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนรายการต่อหน้า สูงสุด 1,000 รายการ ต้องวนเรียกทุกหน้าหากต้องการข้อมูลทั้งหมด; ค่าเริ่มต้น 100 | `2` |
| `province` | query | string | ไม่ | รหัสจังหวัดหรือชื่อจังหวัดในเขตสุขภาพที่ 1 เช่น 50 หรือ เชียงใหม่ หากไม่ส่งจะรวมทั้ง 8 จังหวัด | `"50"` |
| `round` | query | string | ไม่ | รอบกิจกรรมเฝ้าระวังเชิงรุก | `"1"` |
| `start_date` | query | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-01"` |
| `end_date` | query | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันที่ระบุ รูปแบบ YYYY-MM-DD; รูปแบบ date | `"2026-12-28"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/v2/proactive/services?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/v2/proactive/services?page=1&limit=2&province=50&round=1&start_date=2026-12-01&end_date=2026-12-07'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "used_pollution_clinic": 1,
      "knows_dust_free_room": 1,
      "used_dust_free_room": 1,
      "received_health_screening": 1,
      "received_cloth_mask": 1,
      "received_disposable_mask": 1,
      "received_n95_mask": 1
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  },
  "date_range": {
    "start_date": "2026-12-01",
    "end_date": "2026-12-07"
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].used_pollution_clinic` | number | ข้อมูล used_pollution_clinic | `1` |
| `data[].knows_dust_free_room` | number | ข้อมูล knows_dust_free_room | `1` |
| `data[].used_dust_free_room` | number | ข้อมูล used_dust_free_room | `1` |
| `data[].received_health_screening` | number | ข้อมูล received_health_screening | `1` |
| `data[].received_cloth_mask` | number | ข้อมูล received_cloth_mask | `1` |
| `data[].received_disposable_mask` | number | ข้อมูล received_disposable_mask | `1` |
| `data[].received_n95_mask` | number | ข้อมูล received_n95_mask | `1` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |
| `date_range.start_date` | string | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `date_range.end_date` | string | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 400**


```json
{
  "success": false,
  "message": "พารามิเตอร์ไม่ถูกต้อง"
}
```


## 4. Routes ดั้งเดิม

<a id="post-api-auth-register"></a>

### 48. POST `/api/auth/register`

ส่งข้อมูลลงทะเบียนผู้ใช้

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `username` | body | string | ใช่ | ชื่อผู้ใช้ตัวอย่าง | `"demo_user_test"` |
| `password` | body | string | ใช่ | รหัสผ่านตัวอย่าง | `"CHANGE_ME_FOR_TEST_ONLY"` |
| `hospcode` | body | string | ใช่ | รหัสหน่วยบริการ | `"99999"` |
| `hospname` | body | string | ใช่ | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/auth/register
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/auth/register' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-auth-register.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "username": "demo_user_test",
  "password": "CHANGE_ME_FOR_TEST_ONLY",
  "hospcode": "99999",
  "hospname": "หน่วยบริการตัวอย่าง"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 201**


```json
{
  "message": "User registered successfully.",
  "userId": 1
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"User registered successfully."` |
| `userId` | number | รหัสผู้ใช้ | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 409**


```json
{
  "message": "Username already exists."
}
```


<a id="post-api-auth-login"></a>

### 49. POST `/api/auth/login`

ส่งชื่อผู้ใช้และรหัสผ่าน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `username` | body | string | ใช่ | ชื่อผู้ใช้ตัวอย่าง | `"demo_user_test"` |
| `password` | body | string | ใช่ | รหัสผ่านตัวอย่าง | `"CHANGE_ME_FOR_TEST_ONLY"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/auth/login
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/auth/login' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-auth-login.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "username": "demo_user_test",
  "password": "CHANGE_ME_FOR_TEST_ONLY"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Login successful.",
  "token": "<TOKEN_RESPONSE>"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Login successful."` |
| `token` | string | ค่าที่ส่งกลับในฟิลด์ token | `"<TOKEN_RESPONSE>"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "message": "Username และ password จำเป็นต้องมี."
}
```


<a id="post-api-auth-gettoken"></a>

### 50. POST `/api/auth/gettoken`

รับข้อมูล token ในผลตอบกลับ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `username` | body | string | ใช่ | ชื่อผู้ใช้ตัวอย่าง | `"demo_user_test"` |
| `password` | body | string | ใช่ | รหัสผ่านตัวอย่าง | `"CHANGE_ME_FOR_TEST_ONLY"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/auth/gettoken
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/auth/gettoken' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-auth-gettoken.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "username": "demo_user_test",
  "password": "CHANGE_ME_FOR_TEST_ONLY"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "token": "<TOKEN_RESPONSE>"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `token` | string | ค่าที่ส่งกลับในฟิลด์ token | `"<TOKEN_RESPONSE>"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "message": "Username และ password จำเป็นต้องมี."
}
```


<a id="post-api-auth-logout"></a>

### 51. POST `/api/auth/logout`

ส่งคำขอออกจากระบบ

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/auth/logout
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/auth/logout'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Logout successful."
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Logout successful."` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-auth-user"></a>

### 52. GET `/api/auth/user`

รับข้อมูลผู้ใช้

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/auth/user
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/auth/user'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "id": 1,
  "hospcode": "99999",
  "hospname": "หน่วยบริการตัวอย่าง",
  "provcode": "50",
  "distcode": "5001",
  "ssj_ok": 0
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `id` | number | รหัสรายการ | `1` |
| `hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `provcode` | string | รหัสจังหวัด | `"50"` |
| `distcode` | string | รหัสอำเภอ | `"5001"` |
| `ssj_ok` | number | ค่า ssj_ok ของข้อมูลผู้ใช้ | `0` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-supplies"></a>

### 53. GET `/api/supplies`

อ่านรายการเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `page` | query | integer | ไม่ | หมายเลขหน้า ค่าเริ่มต้น 1 | `1` |
| `limit` | query | integer | ไม่ | จำนวนต่อหน้า ค่าเริ่มต้น 10 | `2` |
| `search` | query | string | ไม่ | ข้อความค้นหา | `"หน้ากาก"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies?page=1&limit=2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/supplies?page=1&limit=2'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "page": 1,
  "limit": 2,
  "total": 1,
  "data": [
    {
      "id": 1,
      "hospcode": "99999",
      "provcode": "50",
      "supplie_id": 1,
      "quantity_stock": 100,
      "quantity_add": 20,
      "quantity_minus": 10,
      "quantity_total": 110,
      "created_at": "2026-12-01T02:00:00.000Z",
      "updated_at": "2026-12-01T02:00:00.000Z"
    }
  ]
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `page` | number | หน้าปัจจุบัน | `1` |
| `limit` | number | จำนวนต่อหน้า | `2` |
| `total` | number | จำนวนรายการทั้งหมด | `1` |
| `data[].id` | number | รหัสรายการ | `1` |
| `data[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `data[].provcode` | string | รหัสจังหวัด | `"50"` |
| `data[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `data[].quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |
| `data[].quantity_add` | number | จำนวนรับเข้า | `20` |
| `data[].quantity_minus` | number | จำนวนจ่ายออก | `10` |
| `data[].quantity_total` | number | ยอดคงเหลือ | `110` |
| `data[].created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `data[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-supplies-id"></a>

### 54. GET `/api/supplies/{id}`

อ่านเวชภัณฑ์ตามรหัส

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัสรายการเวชภัณฑ์ | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies/1
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/supplies/1'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "id": 1,
  "hospcode": "99999",
  "provcode": "50",
  "supplie_id": 1,
  "quantity_stock": 100,
  "quantity_add": 20,
  "quantity_minus": 10,
  "quantity_total": 110,
  "created_at": "2026-12-01T02:00:00.000Z",
  "updated_at": "2026-12-01T02:00:00.000Z"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `id` | number | รหัสรายการ | `1` |
| `hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `provcode` | string | รหัสจังหวัด | `"50"` |
| `supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |
| `quantity_add` | number | จำนวนรับเข้า | `20` |
| `quantity_minus` | number | จำนวนจ่ายออก | `10` |
| `quantity_total` | number | ยอดคงเหลือ | `110` |
| `created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "Supply not found."
}
```


<a id="post-api-supplies"></a>

### 55. POST `/api/supplies`

ส่งข้อมูลเวชภัณฑ์รายการใหม่

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `hospital_id` | body | string | ใช่ | รหัสหน่วยบริการที่บันทึก | `"99999"` |
| `supply_id` | body | number | ใช่ | รหัสเวชภัณฑ์ | `1` |
| `quantity_stock` | body | number | ใช่ | ยอดคงคลังเริ่มต้น | `100` |
| `quantity_add` | body | number | ใช่ | จำนวนรับเข้า | `20` |
| `quantity_minus` | body | number | ใช่ | จำนวนจ่ายออก | `10` |
| `quantity_total` | body | number | ใช่ | ยอดคงเหลือ | `110` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/supplies' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-supplies.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "hospital_id": "99999",
  "supply_id": 1,
  "quantity_stock": 100,
  "quantity_add": 20,
  "quantity_minus": 10,
  "quantity_total": 110
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 201**


```json
{
  "id": 1,
  "hospcode": "99999",
  "provcode": "50",
  "supplie_id": 1,
  "quantity_stock": 100,
  "quantity_add": 20,
  "quantity_minus": 10,
  "quantity_total": 110,
  "created_at": "2026-12-01T02:00:00.000Z",
  "updated_at": "2026-12-01T02:00:00.000Z"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `id` | number | รหัสรายการ | `1` |
| `hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `provcode` | string | รหัสจังหวัด | `"50"` |
| `supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |
| `quantity_add` | number | จำนวนรับเข้า | `20` |
| `quantity_minus` | number | จำนวนจ่ายออก | `10` |
| `quantity_total` | number | ยอดคงเหลือ | `110` |
| `created_at` | string | ข้อมูล created_at | `"2026-12-01T02:00:00.000Z"` |
| `updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-supplies-supplyhos"></a>

### 56. GET `/api/supplies/supplyhos`

อ่านข้อมูลเวชภัณฑ์ตามหน่วยบริการ

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies/supplyhos
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/supplies/supplyhos'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "Supply not found."
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Supply not found."` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="put-api-supplies-id"></a>

### 57. PUT `/api/supplies/{id}`

ส่งข้อมูลปรับปรุงยอดเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัสรายการเวชภัณฑ์ | `1` |
| `quantity_stock` | body | number | ใช่ | ยอดคงคลังเริ่มต้น | `100` |
| `quantity_add` | body | number | ใช่ | จำนวนรับเข้า | `20` |
| `quantity_minus` | body | number | ใช่ | จำนวนจ่ายออก | `10` |
| `quantity_total` | body | number | ใช่ | ยอดคงเหลือ | `110` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies/1
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/supplies/1' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-supplies-id.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "quantity_stock": 100,
  "quantity_add": 20,
  "quantity_minus": 10,
  "quantity_total": 110
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Internal server error."` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "Supply not found."
}
```


<a id="delete-api-supplies-id"></a>

### 58. DELETE `/api/supplies/{id}`

ส่งคำขอลบรายการเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `id` | path | integer | ใช่ | รหัสรายการเวชภัณฑ์ | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/supplies/1
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request DELETE 'http://localhost:3000/api/supplies/1'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Internal server error."` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "Supply not found."
}
```


<a id="get-api-frontend-supplielist"></a>

### 59. GET `/api/frontend/supplielist`

อ่านบัญชีเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `search` | query | string | ไม่ | ข้อความค้นหา | `"หน้ากาก"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/frontend/supplielist
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/frontend/supplielist'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "supplie_id": 1,
    "suppliename": "หน้ากาก N95 ตัวอย่าง",
    "supplietype": "อุปกรณ์ป้องกัน",
    "suppliecatalog": "หน้ากาก"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `[].supplietype` | string | ประเภทเวชภัณฑ์ | `"อุปกรณ์ป้องกัน"` |
| `[].suppliecatalog` | string | หมวดหมู่เวชภัณฑ์ | `"หน้ากาก"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-frontend-summary"></a>

### 60. GET `/api/frontend/summary`

อ่านข้อมูลสรุปคงคลังล่าสุด

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/frontend/summary
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/frontend/summary'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "id": 1,
    "provcode": "50",
    "provname": "เชียงใหม่",
    "hospcode": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "supplie_id": 1,
    "suppliename": "หน้ากาก N95 ตัวอย่าง",
    "quantity_stock": 100,
    "supplietype": "อุปกรณ์ป้องกัน",
    "suppliecatalog": "หน้ากาก",
    "updated_at": "2026-12-01T02:00:00.000Z"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].id` | number | รหัสรายการ | `1` |
| `[].provcode` | string | รหัสจังหวัด | `"50"` |
| `[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `[].quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |
| `[].supplietype` | string | ประเภทเวชภัณฑ์ | `"อุปกรณ์ป้องกัน"` |
| `[].suppliecatalog` | string | หมวดหมู่เวชภัณฑ์ | `"หน้ากาก"` |
| `[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-frontend-hospitallist"></a>

### 61. POST `/api/frontend/hospitallist`

อ่านรายการหน่วยบริการ

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/frontend/hospitallist
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/frontend/hospitallist' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-frontend-hospitallist.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "hospcode": "99999",
    "hospname": "หน่วยบริการตัวอย่าง"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-frontend-supplydata"></a>

### 62. POST `/api/frontend/supplydata`

รับยอดคงคลังของหน่วยบริการและเวชภัณฑ์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `hospcode` | body | string | ใช่ | รหัสหน่วยบริการ | `"99999"` |
| `supply_id` | body | number | ใช่ | รหัสเวชภัณฑ์ | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/frontend/supplydata
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/frontend/supplydata' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-frontend-supplydata.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "hospcode": "99999",
  "supply_id": 1
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "quantity_stock": 100
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "ไม่พบข้อมูล"
}
```


<a id="get-api-frontend-supplyhos"></a>

### 63. GET `/api/frontend/supplyhos`

อ่านยอดเวชภัณฑ์จำแนกหน่วยบริการ

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/frontend/supplyhos
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/frontend/supplyhos'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "id": 1,
    "provcode": "50",
    "provname": "เชียงใหม่",
    "hospcode": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "supplie_id": 1,
    "suppliename": "หน้ากาก N95 ตัวอย่าง",
    "quantity_stock": 100,
    "supplietype": "อุปกรณ์ป้องกัน",
    "suppliecatalog": "หน้ากาก",
    "updated_at": "2026-12-01T02:00:00.000Z"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].id` | number | รหัสรายการ | `1` |
| `[].provcode` | string | รหัสจังหวัด | `"50"` |
| `[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `[].supplie_id` | number | รหัสเวชภัณฑ์ | `1` |
| `[].suppliename` | string | ชื่อเวชภัณฑ์ | `"หน้ากาก N95 ตัวอย่าง"` |
| `[].quantity_stock` | number | ยอดคงคลังเริ่มต้น | `100` |
| `[].supplietype` | string | ประเภทเวชภัณฑ์ | `"อุปกรณ์ป้องกัน"` |
| `[].suppliecatalog` | string | หมวดหมู่เวชภัณฑ์ | `"หน้ากาก"` |
| `[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 404**


```json
{
  "message": "ไม่พบข้อมูล"
}
```


<a id="get-api-activities"></a>

### 64. GET `/api/activities`

อ่านประเภทกิจกรรม

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/activities
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/activities'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "id": 1,
    "des": "ประชาสัมพันธ์และเตรียมความพร้อม"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].id` | number | รหัสรายการ | `1` |
| `[].des` | string | ชื่อประเภทกิจกรรม | `"ประชาสัมพันธ์และเตรียมความพร้อม"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-activities"></a>

### 65. POST `/api/activities`

ส่งข้อมูลสร้างกิจกรรม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityType` | body | number | ใช่ | หมายเลขมาตรการ | `1` |
| `year` | body | number | ใช่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/activities
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/activities' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-activities.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityType": 1,
  "year": 2569
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 201**


```json
{
  "message": "Activity created successfully",
  "id": 3001
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Activity created successfully"` |
| `id` | number | รหัสรายการ | `3001` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing required fields or invalid data"
}
```


<a id="get-api-measure1"></a>

### 66. GET `/api/measure1`

อ่านจำนวนกิจกรรมมาตรการ 1

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure1
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/measure1'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "provcode": "50",
    "provname": "เชียงใหม่",
    "activityType": 1,
    "description": "ประชาสัมพันธ์และเตรียมความพร้อม",
    "activityYear": 2026,
    "activityCount": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].provcode` | string | รหัสจังหวัด | `"50"` |
| `[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].activityType` | number | หมายเลขมาตรการ | `1` |
| `[].description` | string | ข้อมูล description | `"ประชาสัมพันธ์และเตรียมความพร้อม"` |
| `[].activityYear` | number | ปีที่สร้างข้อมูล | `2026` |
| `[].activityCount` | number | จำนวนกิจกรรม | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="put-api-measure1"></a>

### 67. PUT `/api/measure1`

ส่งข้อมูลกิจกรรมมาตรการ 1 พร้อมรายการอ้างอิงไฟล์

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityId` | body | number | ใช่ | รหัสกิจกรรมหลัก | `3001` |
| `activityCatalog` | body | number | ไม่ | รหัสประเภทกิจกรรม | `1` |
| `activityDetail` | body | string | ไม่ | รายละเอียดกิจกรรม | `"จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5"` |
| `activityDate` | body | string | ไม่ | วันที่ดำเนินกิจกรรม | `"2026-12-01"` |
| `year` | body | number | ไม่ | ปีของข้อมูล | `2569` |
| `files` | body | array | ไม่ | ข้อมูล files | `[{"filePath":"uploads/activity-example.jpg","fileName":"activity-example.jpg","fileType":"image/jpeg","extension":"jpg","fileSize":1024,"year":2569}]` |
| `files[].filePath` | body | string | ไม่ | เส้นทางอ้างอิงไฟล์ที่จัดเตรียมไว้ | `"uploads/activity-example.jpg"` |
| `files[].fileName` | body | string | ไม่ | ชื่อไฟล์ | `"activity-example.jpg"` |
| `files[].fileType` | body | string | ไม่ | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `files[].extension` | body | string | ไม่ | นามสกุลไฟล์ | `"jpg"` |
| `files[].fileSize` | body | number | ไม่ | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `files[].year` | body | number | ไม่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure1
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/measure1' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-measure1.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityId": 3001,
  "activityCatalog": 1,
  "activityDetail": "จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5",
  "activityDate": "2026-12-01",
  "year": 2569,
  "files": [
    {
      "filePath": "uploads/activity-example.jpg",
      "fileName": "activity-example.jpg",
      "fileType": "image/jpeg",
      "extension": "jpg",
      "fileSize": 1024,
      "year": 2569
    }
  ]
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Measure1 data updated successfully"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Measure1 data updated successfully"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing activity_id"
}
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="get-api-measure2"></a>

### 68. GET `/api/measure2`

อ่านข้อมูลสรุปมาตรการ 2

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/measure2'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "province": "เชียงใหม่",
    "hospital": "หน่วยบริการตัวอย่าง",
    "riskHealthInfo": 1,
    "riskHealthSocial": 1,
    "riskChildTotal": 1,
    "riskChildTakeCare": 1,
    "riskOlderTotal": 1,
    "riskOlderTakeCare": 1,
    "riskPregnantTotal": 1,
    "riskPregnantTakeCare": 1,
    "riskBedriddenTotal": 1,
    "riskBedriddenTakeCare": 1,
    "riskHeartTotal": 1,
    "riskHeartTakeCare": 1,
    "riskCopdTotal": 1,
    "riskCopdTakeCare": 1,
    "healthcareOfficer": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].hospital` | string | ข้อมูล hospital | `"หน่วยบริการตัวอย่าง"` |
| `[].riskHealthInfo` | number | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `[].riskHealthSocial` | number | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `[].riskChildTotal` | number | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `[].riskChildTakeCare` | number | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `[].riskOlderTotal` | number | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `[].riskOlderTakeCare` | number | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `[].riskPregnantTotal` | number | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `[].riskPregnantTakeCare` | number | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `[].riskBedriddenTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `[].riskBedriddenTakeCare` | number | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `[].riskHeartTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `[].riskHeartTakeCare` | number | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `[].riskCopdTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `[].riskCopdTakeCare` | number | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `[].healthcareOfficer` | number | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="put-api-measure2"></a>

### 69. PUT `/api/measure2`

ส่งข้อมูลบันทึกหรือปรับปรุงมาตรการ 2

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityId` | body | number | ใช่ | รหัสกิจกรรมหลัก | `3001` |
| `riskHealthInfo` | body | number | ใช่ | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `riskHealthSocial` | body | number | ใช่ | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `riskChildTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `riskChildTakeCare` | body | number | ใช่ | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `riskOlderTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `riskOlderTakeCare` | body | number | ใช่ | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `riskPregnantTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `riskPregnantTakeCare` | body | number | ใช่ | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `riskBedriddenTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `riskBedriddenTakeCare` | body | number | ใช่ | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `riskHeartTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `riskHeartTakeCare` | body | number | ใช่ | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `riskCopdTotal` | body | number | ใช่ | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `riskCopdTakeCare` | body | number | ใช่ | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `healthcareOfficer` | body | number | ใช่ | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |
| `year` | body | number | ใช่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/measure2' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-measure2.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityId": 3001,
  "riskHealthInfo": 1,
  "riskHealthSocial": 1,
  "riskChildTotal": 1,
  "riskChildTakeCare": 1,
  "riskOlderTotal": 1,
  "riskOlderTakeCare": 1,
  "riskPregnantTotal": 1,
  "riskPregnantTakeCare": 1,
  "riskBedriddenTotal": 1,
  "riskBedriddenTakeCare": 1,
  "riskHeartTotal": 1,
  "riskHeartTakeCare": 1,
  "riskCopdTotal": 1,
  "riskCopdTakeCare": 1,
  "healthcareOfficer": 1,
  "year": 2569
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Measure2 data upserted successfully",
  "id": 2001
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Measure2 data upserted successfully"` |
| `id` | number | รหัสรายการ | `2001` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing required fields"
}
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-measure2-show"></a>

### 70. POST `/api/measure2/show`

รับรายละเอียดมาตรการ 2

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure2/show
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/measure2/show' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-measure2-show.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "activityId": 3001,
    "riskHealthInfo": 1,
    "riskHealthSocial": 1,
    "riskChildTotal": 1,
    "riskChildTakeCare": 1,
    "riskOlderTotal": 1,
    "riskOlderTakeCare": 1,
    "riskPregnantTotal": 1,
    "riskPregnantTakeCare": 1,
    "riskBedriddenTotal": 1,
    "riskBedriddenTakeCare": 1,
    "riskHeartTotal": 1,
    "riskHeartTakeCare": 1,
    "riskCopdTotal": 1,
    "riskCopdTakeCare": 1,
    "healthcareOfficer": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].activityId` | number | รหัสกิจกรรมหลัก | `3001` |
| `[].riskHealthInfo` | number | จำนวนสื่อประชาสัมพันธ์ที่จัดทำ (ชิ้น) | `1` |
| `[].riskHealthSocial` | number | จำนวนการแจ้งเตือนความเสี่ยงผ่านช่องทางต่าง ๆ (ครั้ง) | `1` |
| `[].riskChildTotal` | number | จำนวนเป้าหมายกลุ่มเด็กเล็ก (คน) | `1` |
| `[].riskChildTakeCare` | number | จำนวนเด็กเล็กที่ได้รับการดูแล (คน) | `1` |
| `[].riskOlderTotal` | number | จำนวนเป้าหมายกลุ่มผู้สูงอายุ (คน) | `1` |
| `[].riskOlderTakeCare` | number | จำนวนผู้สูงอายุที่ได้รับการดูแล (คน) | `1` |
| `[].riskPregnantTotal` | number | จำนวนเป้าหมายกลุ่มหญิงตั้งครรภ์ (คน) | `1` |
| `[].riskPregnantTakeCare` | number | จำนวนหญิงตั้งครรภ์ที่ได้รับการดูแล (คน) | `1` |
| `[].riskBedriddenTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยติดเตียง (คน) | `1` |
| `[].riskBedriddenTakeCare` | number | จำนวนผู้ป่วยติดเตียงที่ได้รับการดูแล (คน) | `1` |
| `[].riskHeartTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วยโรคหัวใจ (คน) | `1` |
| `[].riskHeartTakeCare` | number | จำนวนผู้ป่วยโรคหัวใจที่ได้รับการดูแล (คน) | `1` |
| `[].riskCopdTotal` | number | จำนวนเป้าหมายกลุ่มผู้ป่วย COPD (คน) | `1` |
| `[].riskCopdTakeCare` | number | จำนวนผู้ป่วย COPDที่ได้รับการดูแล (คน) | `1` |
| `[].healthcareOfficer` | number | จำนวนเจ้าหน้าที่หรืออาสาสมัครที่ตรวจสุขภาพ (คน) | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="get-api-measure3"></a>

### 71. GET `/api/measure3`

อ่านข้อมูลสรุปมาตรการ 3

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure3
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/measure3'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "province": "เชียงใหม่",
    "pollutionClinicTotal": 1,
    "pollutionCliniService": 1,
    "onlinePollutionClinicTotal": 1,
    "onlinePollutionCliniService": 1,
    "mosquitoNetTotal": 1,
    "mosquitoNetService": 1,
    "nurseryDustFreeTotal": 1,
    "nurseryDustFreeService": 1,
    "publicHealthDustFreeTotal": 1,
    "publicHealthDustFreeService": 1,
    "officeDustFreeTotal": 1,
    "officeDustFreeService": 1,
    "buildingDustFreeTotal": 1,
    "buildingDustFreeService": 1,
    "otherDustFreeTotal": 1,
    "otherDustFreeService": 1,
    "team3DoctorTotal": 1,
    "team3DoctorService": 1,
    "mobileDoctorTotal": 1,
    "mobileDoctorService": 1,
    "civilTakeCareTotal": 1,
    "civilTakeCareService": 1,
    "shertTeamProvTotal": 1,
    "shertTeamProvService": 1,
    "shertTeamDistTotal": 1,
    "shertTeamDistService": 1,
    "envoCccuTotal": 1,
    "envoCccuService": 1,
    "n95MaskGiveCivil": 1,
    "surgicalMaskGiveCivil": 1,
    "n95MaskGiveChild": 1,
    "surgicalMaskGiveChild": 1,
    "n95MaskGiveOlder": 1,
    "surgicalMaskGiveOlder": 1,
    "n95MaskGivePregnant": 1,
    "surgicalMaskGivePregnant": 1,
    "n95MaskGiveBedridden": 1,
    "surgicalMaskGiveBedridden": 1,
    "n95MaskGiveSick": 1,
    "surgicalMaskGiveSick": 1,
    "n95MaskGiveHeart": 1,
    "surgicalMaskGiveHeart": 1,
    "n95MaskGiveCopd": 1,
    "surgicalMaskGiveCopd": 1,
    "skyDoctor": 1,
    "ambulance": 1,
    "year": 2569
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].pollutionClinicTotal` | number | คลินิกมลพิษ (แห่ง) | `1` |
| `[].pollutionCliniService` | number | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `[].onlinePollutionClinicTotal` | number | คลินิกออนไลน์ (แห่ง) | `1` |
| `[].onlinePollutionCliniService` | number | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `[].mosquitoNetTotal` | number | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `[].mosquitoNetService` | number | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `[].nurseryDustFreeTotal` | number | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `[].nurseryDustFreeService` | number | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `[].publicHealthDustFreeTotal` | number | หน่วยงานราชการ (ห้อง) | `1` |
| `[].publicHealthDustFreeService` | number | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `[].officeDustFreeTotal` | number | อาคารสำนักงาน (ห้อง) | `1` |
| `[].officeDustFreeService` | number | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `[].buildingDustFreeTotal` | number | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `[].buildingDustFreeService` | number | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `[].otherDustFreeTotal` | number | สถานที่อื่นๆ (ห้อง) | `1` |
| `[].otherDustFreeService` | number | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `[].team3DoctorTotal` | number | ทีม 3 หมอ (ทีม) | `1` |
| `[].team3DoctorService` | number | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `[].mobileDoctorTotal` | number | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `[].mobileDoctorService` | number | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `[].civilTakeCareTotal` | number | ทีมดูแลประชาชน (ทีม) | `1` |
| `[].civilTakeCareService` | number | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `[].shertTeamProvTotal` | number | SHERT จังหวัด (ทีม) | `1` |
| `[].shertTeamProvService` | number | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `[].shertTeamDistTotal` | number | SHERT อำเภอ (ทีม) | `1` |
| `[].shertTeamDistService` | number | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `[].envoCccuTotal` | number | EnvOcc CU (ทีม) | `1` |
| `[].envoCccuService` | number | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `[].n95MaskGiveCivil` | number | ประชาชน (N95) | `1` |
| `[].surgicalMaskGiveCivil` | number | ประชาชน (Surgical) | `1` |
| `[].n95MaskGiveChild` | number | เด็กเล็ก (N95) | `1` |
| `[].surgicalMaskGiveChild` | number | เด็กเล็ก (Surgical) | `1` |
| `[].n95MaskGiveOlder` | number | ผู้สูงอายุ (N95) | `1` |
| `[].surgicalMaskGiveOlder` | number | ผู้สูงอายุ (Surgical) | `1` |
| `[].n95MaskGivePregnant` | number | หญิงตั้งครรภ์ (N95) | `1` |
| `[].surgicalMaskGivePregnant` | number | หญิงตั้งครรภ์ (Surgical) | `1` |
| `[].n95MaskGiveBedridden` | number | ผู้ป่วยติดเตียง (N95) | `1` |
| `[].surgicalMaskGiveBedridden` | number | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `[].n95MaskGiveSick` | number | ผู้มีโรคประจำตัว (N95) | `1` |
| `[].surgicalMaskGiveSick` | number | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `[].n95MaskGiveHeart` | number | โรคหัวใจ (N95) | `1` |
| `[].surgicalMaskGiveHeart` | number | โรคหัวใจ (Surgical) | `1` |
| `[].n95MaskGiveCopd` | number | โรคทางเดินหายใจ (N95) | `1` |
| `[].surgicalMaskGiveCopd` | number | โรคทางเดินหายใจ (Surgical) | `1` |
| `[].skyDoctor` | number | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `[].ambulance` | number | จำนวนรถพยาบาลตามแบบรายงาน | `1` |
| `[].year` | number | ปีของข้อมูล | `2569` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="put-api-measure3"></a>

### 72. PUT `/api/measure3`

ส่งข้อมูลบันทึกหรือปรับปรุงมาตรการ 3

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityId` | body | number | ใช่ | รหัสกิจกรรมหลัก | `3001` |
| `pollutionClinicTotal` | body | number | ใช่ | คลินิกมลพิษ (แห่ง) | `1` |
| `pollutionCliniService` | body | number | ใช่ | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `onlinePollutionClinicTotal` | body | number | ใช่ | คลินิกออนไลน์ (แห่ง) | `1` |
| `onlinePollutionCliniService` | body | number | ใช่ | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `mosquitoNetTotal` | body | number | ใช่ | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `mosquitoNetService` | body | number | ใช่ | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `nurseryDustFreeTotal` | body | number | ใช่ | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `nurseryDustFreeService` | body | number | ใช่ | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `publicHealthDustFreeTotal` | body | number | ใช่ | หน่วยงานราชการ (ห้อง) | `1` |
| `publicHealthDustFreeService` | body | number | ใช่ | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `officeDustFreeTotal` | body | number | ใช่ | อาคารสำนักงาน (ห้อง) | `1` |
| `officeDustFreeService` | body | number | ใช่ | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `buildingDustFreeTotal` | body | number | ใช่ | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `buildingDustFreeService` | body | number | ใช่ | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `otherDustFreeTotal` | body | number | ใช่ | สถานที่อื่นๆ (ห้อง) | `1` |
| `otherDustFreeService` | body | number | ใช่ | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `team3DoctorTotal` | body | number | ใช่ | ทีม 3 หมอ (ทีม) | `1` |
| `team3DoctorService` | body | number | ใช่ | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `mobileDoctorTotal` | body | number | ใช่ | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `mobileDoctorService` | body | number | ใช่ | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `civilTakeCareTotal` | body | number | ใช่ | ทีมดูแลประชาชน (ทีม) | `1` |
| `civilTakeCareService` | body | number | ใช่ | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `shertTeamProvTotal` | body | number | ใช่ | SHERT จังหวัด (ทีม) | `1` |
| `shertTeamProvService` | body | number | ใช่ | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `shertTeamDistTotal` | body | number | ใช่ | SHERT อำเภอ (ทีม) | `1` |
| `shertTeamDistService` | body | number | ใช่ | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `envoCccuTotal` | body | number | ใช่ | EnvOcc CU (ทีม) | `1` |
| `envoCccuService` | body | number | ใช่ | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `n95MaskGiveCivil` | body | number | ใช่ | ประชาชน (N95) | `1` |
| `surgicalMaskGiveCivil` | body | number | ใช่ | ประชาชน (Surgical) | `1` |
| `n95MaskGiveChild` | body | number | ใช่ | เด็กเล็ก (N95) | `1` |
| `surgicalMaskGiveChild` | body | number | ใช่ | เด็กเล็ก (Surgical) | `1` |
| `n95MaskGiveOlder` | body | number | ใช่ | ผู้สูงอายุ (N95) | `1` |
| `surgicalMaskGiveOlder` | body | number | ใช่ | ผู้สูงอายุ (Surgical) | `1` |
| `n95MaskGivePregnant` | body | number | ใช่ | หญิงตั้งครรภ์ (N95) | `1` |
| `surgicalMaskGivePregnant` | body | number | ใช่ | หญิงตั้งครรภ์ (Surgical) | `1` |
| `n95MaskGiveBedridden` | body | number | ใช่ | ผู้ป่วยติดเตียง (N95) | `1` |
| `surgicalMaskGiveBedridden` | body | number | ใช่ | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `n95MaskGiveSick` | body | number | ใช่ | ผู้มีโรคประจำตัว (N95) | `1` |
| `surgicalMaskGiveSick` | body | number | ใช่ | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `n95MaskGiveHeart` | body | number | ใช่ | โรคหัวใจ (N95) | `1` |
| `surgicalMaskGiveHeart` | body | number | ใช่ | โรคหัวใจ (Surgical) | `1` |
| `n95MaskGiveCopd` | body | number | ใช่ | โรคทางเดินหายใจ (N95) | `1` |
| `surgicalMaskGiveCopd` | body | number | ใช่ | โรคทางเดินหายใจ (Surgical) | `1` |
| `skyDoctor` | body | number | ใช่ | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `ambulance` | body | number | ใช่ | จำนวนรถพยาบาลตามแบบรายงาน | `1` |
| `year` | body | number | ใช่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure3
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/measure3' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-measure3.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityId": 3001,
  "pollutionClinicTotal": 1,
  "pollutionCliniService": 1,
  "onlinePollutionClinicTotal": 1,
  "onlinePollutionCliniService": 1,
  "mosquitoNetTotal": 1,
  "mosquitoNetService": 1,
  "nurseryDustFreeTotal": 1,
  "nurseryDustFreeService": 1,
  "publicHealthDustFreeTotal": 1,
  "publicHealthDustFreeService": 1,
  "officeDustFreeTotal": 1,
  "officeDustFreeService": 1,
  "buildingDustFreeTotal": 1,
  "buildingDustFreeService": 1,
  "otherDustFreeTotal": 1,
  "otherDustFreeService": 1,
  "team3DoctorTotal": 1,
  "team3DoctorService": 1,
  "mobileDoctorTotal": 1,
  "mobileDoctorService": 1,
  "civilTakeCareTotal": 1,
  "civilTakeCareService": 1,
  "shertTeamProvTotal": 1,
  "shertTeamProvService": 1,
  "shertTeamDistTotal": 1,
  "shertTeamDistService": 1,
  "envoCccuTotal": 1,
  "envoCccuService": 1,
  "n95MaskGiveCivil": 1,
  "surgicalMaskGiveCivil": 1,
  "n95MaskGiveChild": 1,
  "surgicalMaskGiveChild": 1,
  "n95MaskGiveOlder": 1,
  "surgicalMaskGiveOlder": 1,
  "n95MaskGivePregnant": 1,
  "surgicalMaskGivePregnant": 1,
  "n95MaskGiveBedridden": 1,
  "surgicalMaskGiveBedridden": 1,
  "n95MaskGiveSick": 1,
  "surgicalMaskGiveSick": 1,
  "n95MaskGiveHeart": 1,
  "surgicalMaskGiveHeart": 1,
  "n95MaskGiveCopd": 1,
  "surgicalMaskGiveCopd": 1,
  "skyDoctor": 1,
  "ambulance": 1,
  "year": 2569
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Measure3 data upserted successfully",
  "id": 2001
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Measure3 data upserted successfully"` |
| `id` | number | รหัสรายการ | `2001` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing required fields"
}
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-measure3-show"></a>

### 73. POST `/api/measure3/show`

รับรายละเอียดมาตรการ 3

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure3/show
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/measure3/show' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-measure3-show.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "activityId": 3001,
    "pollutionClinicTotal": 1,
    "pollutionCliniService": 1,
    "onlinePollutionClinicTotal": 1,
    "onlinePollutionCliniService": 1,
    "mosquitoNetTotal": 1,
    "mosquitoNetService": 1,
    "nurseryDustFreeTotal": 1,
    "nurseryDustFreeService": 1,
    "publicHealthDustFreeTotal": 1,
    "publicHealthDustFreeService": 1,
    "officeDustFreeTotal": 1,
    "officeDustFreeService": 1,
    "buildingDustFreeTotal": 1,
    "buildingDustFreeService": 1,
    "otherDustFreeTotal": 1,
    "otherDustFreeService": 1,
    "team3DoctorTotal": 1,
    "team3DoctorService": 1,
    "mobileDoctorTotal": 1,
    "mobileDoctorService": 1,
    "civilTakeCareTotal": 1,
    "civilTakeCareService": 1,
    "shertTeamProvTotal": 1,
    "shertTeamProvService": 1,
    "shertTeamDistTotal": 1,
    "shertTeamDistService": 1,
    "envoCccuTotal": 1,
    "envoCccuService": 1,
    "n95MaskGiveCivil": 1,
    "surgicalMaskGiveCivil": 1,
    "n95MaskGiveChild": 1,
    "surgicalMaskGiveChild": 1,
    "n95MaskGiveOlder": 1,
    "surgicalMaskGiveOlder": 1,
    "n95MaskGivePregnant": 1,
    "surgicalMaskGivePregnant": 1,
    "n95MaskGiveBedridden": 1,
    "surgicalMaskGiveBedridden": 1,
    "n95MaskGiveSick": 1,
    "surgicalMaskGiveSick": 1,
    "n95MaskGiveHeart": 1,
    "surgicalMaskGiveHeart": 1,
    "n95MaskGiveCopd": 1,
    "surgicalMaskGiveCopd": 1,
    "skyDoctor": 1,
    "ambulance": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].activityId` | number | รหัสกิจกรรมหลัก | `3001` |
| `[].pollutionClinicTotal` | number | คลินิกมลพิษ (แห่ง) | `1` |
| `[].pollutionCliniService` | number | คลินิกมลพิษ (ผู้รับบริการ (ราย)) | `1` |
| `[].onlinePollutionClinicTotal` | number | คลินิกออนไลน์ (แห่ง) | `1` |
| `[].onlinePollutionCliniService` | number | คลินิกออนไลน์ (ผู้รับบริการ (ราย)) | `1` |
| `[].mosquitoNetTotal` | number | มุ้งสู้ฝุ่น (คงคลัง) | `1` |
| `[].mosquitoNetService` | number | มุ้งสู้ฝุ่น (แจก (หลัง)) | `1` |
| `[].nurseryDustFreeTotal` | number | ศูนย์เด็กเล็ก (ห้อง) | `1` |
| `[].nurseryDustFreeService` | number | ศูนย์เด็กเล็ก (ผู้รับบริการ (ราย)) | `1` |
| `[].publicHealthDustFreeTotal` | number | หน่วยงานราชการ (ห้อง) | `1` |
| `[].publicHealthDustFreeService` | number | หน่วยงานราชการ (ผู้รับบริการ (ราย)) | `1` |
| `[].officeDustFreeTotal` | number | อาคารสำนักงาน (ห้อง) | `1` |
| `[].officeDustFreeService` | number | อาคารสำนักงาน (ผู้รับบริการ (ราย)) | `1` |
| `[].buildingDustFreeTotal` | number | ร้านอาหาร/อื่นๆ (ห้อง) | `1` |
| `[].buildingDustFreeService` | number | ร้านอาหาร/อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `[].otherDustFreeTotal` | number | สถานที่อื่นๆ (ห้อง) | `1` |
| `[].otherDustFreeService` | number | สถานที่อื่นๆ (ผู้รับบริการ (ราย)) | `1` |
| `[].team3DoctorTotal` | number | ทีม 3 หมอ (ทีม) | `1` |
| `[].team3DoctorService` | number | ทีม 3 หมอ (ลงพื้นที่ (ทีม)) | `1` |
| `[].mobileDoctorTotal` | number | หน่วยแพทย์เคลื่อนที่ (ทีม) | `1` |
| `[].mobileDoctorService` | number | หน่วยแพทย์เคลื่อนที่ (ลงพื้นที่ (ทีม)) | `1` |
| `[].civilTakeCareTotal` | number | ทีมดูแลประชาชน (ทีม) | `1` |
| `[].civilTakeCareService` | number | ทีมดูแลประชาชน (ลงพื้นที่ (ทีม)) | `1` |
| `[].shertTeamProvTotal` | number | SHERT จังหวัด (ทีม) | `1` |
| `[].shertTeamProvService` | number | SHERT จังหวัด (ลงพื้นที่ (ทีม)) | `1` |
| `[].shertTeamDistTotal` | number | SHERT อำเภอ (ทีม) | `1` |
| `[].shertTeamDistService` | number | SHERT อำเภอ (ลงพื้นที่ (ทีม)) | `1` |
| `[].envoCccuTotal` | number | EnvOcc CU (ทีม) | `1` |
| `[].envoCccuService` | number | EnvOcc CU (ลงพื้นที่ (ทีม)) | `1` |
| `[].n95MaskGiveCivil` | number | ประชาชน (N95) | `1` |
| `[].surgicalMaskGiveCivil` | number | ประชาชน (Surgical) | `1` |
| `[].n95MaskGiveChild` | number | เด็กเล็ก (N95) | `1` |
| `[].surgicalMaskGiveChild` | number | เด็กเล็ก (Surgical) | `1` |
| `[].n95MaskGiveOlder` | number | ผู้สูงอายุ (N95) | `1` |
| `[].surgicalMaskGiveOlder` | number | ผู้สูงอายุ (Surgical) | `1` |
| `[].n95MaskGivePregnant` | number | หญิงตั้งครรภ์ (N95) | `1` |
| `[].surgicalMaskGivePregnant` | number | หญิงตั้งครรภ์ (Surgical) | `1` |
| `[].n95MaskGiveBedridden` | number | ผู้ป่วยติดเตียง (N95) | `1` |
| `[].surgicalMaskGiveBedridden` | number | ผู้ป่วยติดเตียง (Surgical) | `1` |
| `[].n95MaskGiveSick` | number | ผู้มีโรคประจำตัว (N95) | `1` |
| `[].surgicalMaskGiveSick` | number | ผู้มีโรคประจำตัว (Surgical) | `1` |
| `[].n95MaskGiveHeart` | number | โรคหัวใจ (N95) | `1` |
| `[].surgicalMaskGiveHeart` | number | โรคหัวใจ (Surgical) | `1` |
| `[].n95MaskGiveCopd` | number | โรคทางเดินหายใจ (N95) | `1` |
| `[].surgicalMaskGiveCopd` | number | โรคทางเดินหายใจ (Surgical) | `1` |
| `[].skyDoctor` | number | จำนวนการปฏิบัติการแพทย์ทางอากาศตามแบบรายงาน | `1` |
| `[].ambulance` | number | จำนวนรถพยาบาลตามแบบรายงาน | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="get-api-measure4"></a>

### 74. GET `/api/measure4`

อ่านข้อมูลสรุปมาตรการ 4

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure4
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/measure4'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "province": "เชียงใหม่",
    "activity_id": 3001,
    "openPheocDate": "2026-12-01",
    "closePheocDate": null,
    "openDontBurnDate": "2026-12-01",
    "closeDontBurnDate": null,
    "lawEnforcement": 1,
    "year": 2569
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `[].openPheocDate` | string | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `[].closePheocDate` | null | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `[].openDontBurnDate` | string | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `[].closeDontBurnDate` | null | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `[].lawEnforcement` | number | ข้อมูล lawEnforcement | `1` |
| `[].year` | number | ปีของข้อมูล | `2569` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="put-api-measure4"></a>

### 75. PUT `/api/measure4`

ส่งข้อมูลปรับปรุงมาตรการ 4

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityId` | body | number | ใช่ | รหัสกิจกรรมหลัก | `3001` |
| `openPheocDate` | body | string | ใช่ | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `closePheocDate` | body | string \| null | ไม่ | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `openDontBurnDate` | body | string | ไม่ | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `closeDontBurnDate` | body | string \| null | ไม่ | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `lawEnforcement` | body | number | ใช่ | ข้อมูล lawEnforcement | `1` |
| `year` | body | number | ใช่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure4
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/measure4' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-measure4.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityId": 3001,
  "openPheocDate": "2026-12-01",
  "closePheocDate": null,
  "openDontBurnDate": "2026-12-01",
  "closeDontBurnDate": null,
  "lawEnforcement": 1,
  "year": 2569
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Measure4 data upserted successfully",
  "id": 2004
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Measure4 data upserted successfully"` |
| `id` | number | รหัสรายการ | `2004` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing required fields"
}
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-measure4"></a>

### 76. POST `/api/measure4`

ส่งข้อมูลสร้างมาตรการ 4

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `activityId` | body | number | ใช่ | รหัสกิจกรรมหลัก | `3001` |
| `openPheocDate` | body | string | ใช่ | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `closePheocDate` | body | string \| null | ไม่ | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `openDontBurnDate` | body | string | ไม่ | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `closeDontBurnDate` | body | string \| null | ไม่ | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `lawEnforcement` | body | number | ใช่ | ข้อมูล lawEnforcement | `1` |
| `year` | body | number | ใช่ | ปีของข้อมูล | `2569` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure4
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/measure4' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-measure4.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "activityId": 3001,
  "openPheocDate": "2026-12-01",
  "closePheocDate": null,
  "openDontBurnDate": "2026-12-01",
  "closeDontBurnDate": null,
  "lawEnforcement": 1,
  "year": 2569
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 201**


```json
{
  "message": "Measure4 data created successfully",
  "id": 2004
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Measure4 data created successfully"` |
| `id` | number | รหัสรายการ | `2004` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "error": "Missing required fields"
}
```


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-measure4-show"></a>

### 77. POST `/api/measure4/show`

รับรายละเอียดมาตรการ 4

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/measure4/show
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/measure4/show' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-measure4-show.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "activityId": 3001,
    "openPheocDate": "2026-12-01",
    "closePheocDate": null,
    "openDontBurnDate": "2026-12-01",
    "closeDontBurnDate": null,
    "lawEnforcement": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].activityId` | number | รหัสกิจกรรมหลัก | `3001` |
| `[].openPheocDate` | string | วันที่เปิดศูนย์ PHEOC ตามข้อมูลหลัก | `"2026-12-01"` |
| `[].closePheocDate` | null | วันที่ปิดศูนย์ PHEOC ตามข้อมูลหลัก | `null` |
| `[].openDontBurnDate` | string | วันที่เริ่มประกาศห้ามเผา | `"2026-12-01"` |
| `[].closeDontBurnDate` | null | วันที่สิ้นสุดประกาศห้ามเผา | `null` |
| `[].lawEnforcement` | number | ข้อมูล lawEnforcement | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "error": "Internal Server Error"
}
```


<a id="post-api-pher-getpatientinjurydead"></a>

### 78. POST `/api/pher/getpatientinjurydead`

รับรายการอุบัติเหตุที่มีข้อมูลเสียชีวิต

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/getpatientinjurydead
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/getpatientinjurydead' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-getpatientinjurydead.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "guid": "DEMO-GUID-001",
    "accident_date": "2026-12-01",
    "accident_time": "09:00:00",
    "hospital_name": "หน่วยบริการตัวอย่าง",
    "hn": "TEST-HN001",
    "patient_name": "ผู้รับบริการสมมติ",
    "patient_sex": "1",
    "patient_age": 36,
    "death_date": "2026-12-01"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].guid` | string | รหัสอ้างอิงรายการ | `"DEMO-GUID-001"` |
| `[].accident_date` | string | ข้อมูล accident_date | `"2026-12-01"` |
| `[].accident_time` | string | ข้อมูล accident_time | `"09:00:00"` |
| `[].hospital_name` | string | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `[].hn` | string | เลขระเบียนผู้รับบริการตัวอย่าง | `"TEST-HN001"` |
| `[].patient_name` | string | ข้อมูล patient_name | `"ผู้รับบริการสมมติ"` |
| `[].patient_sex` | string | ข้อมูล patient_sex | `"1"` |
| `[].patient_age` | number | ข้อมูล patient_age | `36` |
| `[].death_date` | string | ข้อมูล death_date | `"2026-12-01"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="put-api-pher-deletepatientinjurydead"></a>

### 79. PUT `/api/pher/deletepatientinjurydead`

ส่งรหัสรายการเพื่อปรับสถานะข้อมูล

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `guid` | body | string | ใช่ | รหัสอ้างอิงรายการ | `"DEMO-GUID-001"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/deletepatientinjurydead
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request PUT 'http://localhost:3000/api/pher/deletepatientinjurydead' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/put-api-pher-deletepatientinjurydead.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "guid": "DEMO-GUID-001"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "ลบข้อมูลสำเร็จ"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"ลบข้อมูลสำเร็จ"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-pher-getinjuryrti"></a>

### 80. POST `/api/pher/getinjuryrti`

รับสถิติอุบัติเหตุรายจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/getinjuryrti
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/getinjuryrti' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-getinjuryrti.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "accident_date": "2026-12-01",
    "injury_case": 10,
    "dead_case": 1,
    "prev_injury_case": 8,
    "prev_dead_case": 1,
    "injury_pct_diff": 25,
    "dead_pct_diff": 0,
    "cumulative_injury_2025": 10,
    "cumulative_dead_2025": 1,
    "cumulative_injury_2024": 8,
    "cumulative_dead_2024": 1,
    "hospital_province": "เชียงใหม่"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].accident_date` | string | ข้อมูล accident_date | `"2026-12-01"` |
| `[].injury_case` | number | ข้อมูล injury_case | `10` |
| `[].dead_case` | number | ข้อมูล dead_case | `1` |
| `[].prev_injury_case` | number | ข้อมูล prev_injury_case | `8` |
| `[].prev_dead_case` | number | ข้อมูล prev_dead_case | `1` |
| `[].injury_pct_diff` | number | ข้อมูล injury_pct_diff | `25` |
| `[].dead_pct_diff` | number | ข้อมูล dead_pct_diff | `0` |
| `[].cumulative_injury_2025` | number | ข้อมูล cumulative_injury_2025 | `10` |
| `[].cumulative_dead_2025` | number | ข้อมูล cumulative_dead_2025 | `1` |
| `[].cumulative_injury_2024` | number | ข้อมูล cumulative_injury_2024 | `8` |
| `[].cumulative_dead_2024` | number | ข้อมูล cumulative_dead_2024 | `1` |
| `[].hospital_province` | string | ข้อมูล hospital_province | `"เชียงใหม่"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-pher-getinjurytotal"></a>

### 81. POST `/api/pher/getinjurytotal`

รับสถิติอุบัติเหตุรวม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/getinjurytotal
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/getinjurytotal' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-getinjurytotal.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "accident_date": "2026-12-01",
    "injury_case": 10,
    "dead_case": 1,
    "prev_injury_case": 8,
    "prev_dead_case": 1,
    "injury_pct_diff": 25,
    "dead_pct_diff": 0,
    "cumulative_injury_2025": 10,
    "cumulative_dead_2025": 1,
    "cumulative_injury_2024": 8,
    "cumulative_dead_2024": 1
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].accident_date` | string | ข้อมูล accident_date | `"2026-12-01"` |
| `[].injury_case` | number | ข้อมูล injury_case | `10` |
| `[].dead_case` | number | ข้อมูล dead_case | `1` |
| `[].prev_injury_case` | number | ข้อมูล prev_injury_case | `8` |
| `[].prev_dead_case` | number | ข้อมูล prev_dead_case | `1` |
| `[].injury_pct_diff` | number | ข้อมูล injury_pct_diff | `25` |
| `[].dead_pct_diff` | number | ข้อมูล dead_pct_diff | `0` |
| `[].cumulative_injury_2025` | number | ข้อมูล cumulative_injury_2025 | `10` |
| `[].cumulative_dead_2025` | number | ข้อมูล cumulative_dead_2025 | `1` |
| `[].cumulative_injury_2024` | number | ข้อมูล cumulative_injury_2024 | `8` |
| `[].cumulative_dead_2024` | number | ข้อมูล cumulative_dead_2024 | `1` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-pher-getriskvehicle"></a>

### 82. POST `/api/pher/getriskvehicle`

รับสรุปประเภทยานพาหนะ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/getriskvehicle
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/getriskvehicle' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-getriskvehicle.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "vehicle_type": "รถจักรยานยนต์",
    "vehicle_count": 10,
    "percentage": 50
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].vehicle_type` | string | ข้อมูล vehicle_type | `"รถจักรยานยนต์"` |
| `[].vehicle_count` | number | ข้อมูล vehicle_count | `10` |
| `[].percentage` | number | ข้อมูล percentage | `50` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-pher-riskrti"></a>

### 83. POST `/api/pher/riskrti`

รับสรุปปัจจัยเสี่ยงอุบัติเหตุ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/riskrti
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/riskrti' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-riskrti.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "no_helmet_count": 2,
    "helmet_count": 8,
    "no_helmet_percentage": 20,
    "no_belt_count": 1,
    "belt_count": 9,
    "no_belt_percentage": 10,
    "alcohol_use_count": 1,
    "alcohol_use_percentage": 10,
    "drug_use_count": 0,
    "drug_use_percentage": 0,
    "phone_use_count": 0,
    "phone_use_percentage": 0,
    "total_cases": 10
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].no_helmet_count` | number | ข้อมูล no_helmet_count | `2` |
| `[].helmet_count` | number | ข้อมูล helmet_count | `8` |
| `[].no_helmet_percentage` | number | ข้อมูล no_helmet_percentage | `20` |
| `[].no_belt_count` | number | ข้อมูล no_belt_count | `1` |
| `[].belt_count` | number | ข้อมูล belt_count | `9` |
| `[].no_belt_percentage` | number | ข้อมูล no_belt_percentage | `10` |
| `[].alcohol_use_count` | number | ข้อมูล alcohol_use_count | `1` |
| `[].alcohol_use_percentage` | number | ข้อมูล alcohol_use_percentage | `10` |
| `[].drug_use_count` | number | ข้อมูล drug_use_count | `0` |
| `[].drug_use_percentage` | number | ข้อมูล drug_use_percentage | `0` |
| `[].phone_use_count` | number | ข้อมูล phone_use_count | `0` |
| `[].phone_use_percentage` | number | ข้อมูล phone_use_percentage | `0` |
| `[].total_cases` | number | จำนวนผู้ป่วยรวม | `10` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-pher-riskroad"></a>

### 84. POST `/api/pher/riskroad`

รับสรุปประเภทถนน

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ใช่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ใช่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/pher/riskroad
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/pher/riskroad' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-pher-riskroad.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "accident_location_detail": "ถนนหรือทางหลวง",
    "count_accident": 10,
    "percentage": 50
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].accident_location_detail` | string | ข้อมูล accident_location_detail | `"ถนนหรือทางหลวง"` |
| `[].count_accident` | number | ข้อมูล count_accident | `10` |
| `[].percentage` | number | ข้อมูล percentage | `50` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-public-diseasebyhospital"></a>

### 85. POST `/api/public/diseasebyhospital`

รับจำนวนผู้ป่วยแยกโรงพยาบาลแบบดั้งเดิม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `province` | body | string | ไม่ | ชื่อจังหวัด | `"เชียงใหม่"` |
| `search` | body | string | ไม่ | ข้อมูล search | `"ทางเดินหายใจ"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/diseasebyhospital
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/public/diseasebyhospital' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-public-diseasebyhospital.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "province": "เชียงใหม่",
  "search": "ทางเดินหายใจ"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "disease_name": "โรคระบบทางเดินหายใจ",
    "service_date": "2026-12-01",
    "province": "เชียงใหม่",
    "hospital_name": "หน่วยบริการตัวอย่าง",
    "patient_count": 10
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].disease_name` | string | ข้อมูล disease_name | `"โรคระบบทางเดินหายใจ"` |
| `[].service_date` | string | วันที่รับบริการ | `"2026-12-01"` |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].hospital_name` | string | ชื่อโรงพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `[].patient_count` | number | ข้อมูล patient_count | `10` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "errors": [
    {
      "type": "field",
      "value": "invalid-date",
      "msg": "Invalid value",
      "path": "start_date",
      "location": "body"
    }
  ]
}
```


<a id="post-api-public-pm25"></a>

### 86. POST `/api/public/pm25`

รับ PM2.5 รายอำเภอแบบดั้งเดิม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `province` | body | string | ไม่ | ชื่อจังหวัด | `"เชียงใหม่"` |
| `search` | body | string | ไม่ | ค่าค้นหาตาม event_valid | `"normal"` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/pm25
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/public/pm25' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-public-pm25.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "province": "เชียงใหม่"
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "province": "เชียงใหม่",
    "amphur": "เมืองเชียงใหม่",
    "event_valid": "normal",
    "pm25_max": 31,
    "color": "green",
    "distcode": "5001",
    "collect_date": "2026-12-01"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].amphur` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `[].event_valid` | string | ข้อมูล event_valid | `"normal"` |
| `[].pm25_max` | number | ค่า PM2.5 สูงสุด | `31` |
| `[].color` | string | ข้อมูล color | `"green"` |
| `[].distcode` | string | รหัสอำเภอ | `"5001"` |
| `[].collect_date` | string | ข้อมูล collect_date | `"2026-12-01"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "errors": [
    {
      "type": "field",
      "msg": "Invalid value",
      "path": "start_date",
      "location": "body"
    }
  ]
}
```


<a id="get-api-public-activitylist"></a>

### 87. GET `/api/public/activitylist`

รับรายการกิจกรรมพร้อมข้อมูลไฟล์แนบแบบดั้งเดิม

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/activitylist
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/activitylist'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "activity_id": 3001,
    "activity_catalog": 1,
    "catalogname": "ประชาสัมพันธ์",
    "activity_detail": "จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5",
    "hosp_code": "99999",
    "hospname": "หน่วยบริการตัวอย่าง",
    "prov_code": "50",
    "provname": "เชียงใหม่",
    "dist_code": "5001",
    "updated_at": "2026-12-01T02:00:00.000Z",
    "uploads": [
      {
        "upload_id": 1001,
        "measure1_id": 2001,
        "file_type": "image/jpeg",
        "extension": "jpg",
        "file_size": 1024,
        "file_url": "http://localhost:3000/api/public/v2/files/1001",
        "image_url": "http://localhost:3000/api/public/v2/images/1001"
      }
    ]
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].activity_id` | number | รหัสกิจกรรมหลัก | `3001` |
| `[].activity_catalog` | number | รหัสประเภทกิจกรรม | `1` |
| `[].catalogname` | string | ข้อมูล catalogname | `"ประชาสัมพันธ์"` |
| `[].activity_detail` | string | รายละเอียดกิจกรรม | `"จัดกิจกรรมให้ความรู้เรื่องการป้องกันฝุ่น PM2.5"` |
| `[].hosp_code` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].hospname` | string | ชื่อหน่วยบริการ | `"หน่วยบริการตัวอย่าง"` |
| `[].prov_code` | string | รหัสจังหวัด | `"50"` |
| `[].provname` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].dist_code` | string | รหัสอำเภอ | `"5001"` |
| `[].updated_at` | string | ข้อมูล updated_at | `"2026-12-01T02:00:00.000Z"` |
| `[].uploads[].upload_id` | number | รหัสไฟล์แนบ | `1001` |
| `[].uploads[].measure1_id` | number | รหัสระเบียนมาตรการ 1 | `2001` |
| `[].uploads[].file_type` | string | ชนิดไฟล์ MIME | `"image/jpeg"` |
| `[].uploads[].extension` | string | นามสกุลไฟล์ | `"jpg"` |
| `[].uploads[].file_size` | number | ขนาดไฟล์ หน่วยไบต์ | `1024` |
| `[].uploads[].file_url` | string | URL เต็มสำหรับเปิดไฟล์แนบรูปภาพหรือ PDF | `"http://localhost:3000/api/public/v2/files/1001"` |
| `[].uploads[].image_url` | string | URL เต็มสำหรับเปิดรูปภาพ | `"http://localhost:3000/api/public/v2/images/1001"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="get-api-public-cluster"></a>

### 88. GET `/api/public/cluster`

รับสรุปกลุ่มก้อนผู้ป่วยแบบดั้งเดิม

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/public/cluster
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/public/cluster'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "yr": 2026,
    "mm": 12,
    "hospcode": "99999",
    "hosname": "หน่วยบริการตัวอย่าง",
    "province": "เชียงใหม่",
    "amphur": "เมืองเชียงใหม่",
    "groupname": "โรคระบบทางเดินหายใจ",
    "diagtype": 1,
    "patient_count": 10
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].yr` | number | ปี | `2026` |
| `[].mm` | number | เดือน | `12` |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].hosname` | string | ชื่อสถานพยาบาล | `"หน่วยบริการตัวอย่าง"` |
| `[].province` | string | ชื่อจังหวัด | `"เชียงใหม่"` |
| `[].amphur` | string | ชื่ออำเภอ | `"เมืองเชียงใหม่"` |
| `[].groupname` | string | ข้อมูล groupname | `"โรคระบบทางเดินหายใจ"` |
| `[].diagtype` | number | ประเภทการวินิจฉัย | `1` |
| `[].patient_count` | number | ข้อมูล patient_count | `10` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-region1-export-pm25"></a>

### 89. POST `/api/region1_export/pm25`

รับสรุปฝุ่นรายวันระดับจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `provinces` | body | array | ไม่ | รหัสจังหวัดเดียว หลายรหัส หรือข้อความคั่นจุลภาค | `["50","51"]` |
| `page` | body | number | ไม่ | หน้าปัจจุบัน | `1` |
| `limit` | body | number | ไม่ | จำนวนต่อหน้า | `2` |
| `PROVINCES` | body | string \| number \| array | ไม่ | ชื่อพิมพ์ใหญ่ของตัวกรองจังหวัด ใช้รูปแบบเดียวกับ provinces | `["50","51"]` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/region1_export/pm25
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/region1_export/pm25' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-region1-export-pm25.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "provinces": [
    "50",
    "51"
  ],
  "page": 1,
  "limit": 2
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": 50,
      "date": "2026-12-01",
      "pm25_value": 25.5
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | number | รหัสจังหวัด | `50` |
| `data[].date` | string | วันที่ | `"2026-12-01"` |
| `data[].pm25_value` | number | ค่า PM2.5 หน่วยไมโครกรัมต่อลูกบาศก์เมตร | `25.5` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "success": false,
  "message": "Invalid province code(s): 99. Allowed Region 1 provinces: 50, 51, 52, 54, 55, 56, 57, 58"
}
```


<a id="post-api-region1-export-preparation"></a>

### 90. POST `/api/region1_export/preparation`

รับสรุปการเตรียมความพร้อมรายจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `provinces` | body | array | ไม่ | รหัสจังหวัดเดียว หลายรหัส หรือข้อความคั่นจุลภาค | `["50","51"]` |
| `page` | body | number | ไม่ | หน้าปัจจุบัน | `1` |
| `limit` | body | number | ไม่ | จำนวนต่อหน้า | `2` |
| `PROVINCES` | body | string \| number \| array | ไม่ | ชื่อพิมพ์ใหญ่ของตัวกรองจังหวัด ใช้รูปแบบเดียวกับ provinces | `["50","51"]` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/region1_export/preparation
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/region1_export/preparation' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-region1-export-preparation.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "provinces": [
    "50",
    "51"
  ],
  "page": 1,
  "limit": 2
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": 50,
      "report_date": "2026-12-01",
      "report_data": {
        "1": [
          {
            "status": "done",
            "detail": "จัดกิจกรรมให้ความรู้"
          }
        ]
      }
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | number | รหัสจังหวัด | `50` |
| `data[].report_date` | string | วันที่รายงาน | `"2026-12-01"` |
| `data[].report_data.1[].status` | string | สถานะกิจกรรม | `"done"` |
| `data[].report_data.1[].detail` | string | รายละเอียดกิจกรรม | `"จัดกิจกรรมให้ความรู้"` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "success": false,
  "message": "Invalid province code(s): 99. Allowed Region 1 provinces: 50, 51, 52, 54, 55, 56, 57, 58"
}
```


<a id="post-api-region1-export-emergency"></a>

### 91. POST `/api/region1_export/emergency`

รับสรุปสถานการณ์ฉุกเฉินรายจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `provinces` | body | array | ไม่ | รหัสจังหวัดเดียว หลายรหัส หรือข้อความคั่นจุลภาค | `["50","51"]` |
| `page` | body | number | ไม่ | หน้าปัจจุบัน | `1` |
| `limit` | body | number | ไม่ | จำนวนต่อหน้า | `2` |
| `PROVINCES` | body | string \| number \| array | ไม่ | ชื่อพิมพ์ใหญ่ของตัวกรองจังหวัด ใช้รูปแบบเดียวกับ provinces | `["50","51"]` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/region1_export/emergency
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/region1_export/emergency' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-region1-export-emergency.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "provinces": [
    "50",
    "51"
  ],
  "page": 1,
  "limit": 2
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "report_date": "2026-12-01",
      "eoc_status": "opened",
      "vulnerable_groups_target": 100,
      "vulnerable_groups_cared": 80,
      "clean_room_usage": 20
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].report_date` | string | วันที่รายงาน | `"2026-12-01"` |
| `data[].eoc_status` | string | สถานะศูนย์ PHEOC | `"opened"` |
| `data[].vulnerable_groups_target` | number | เป้าหมายกลุ่มเปราะบางรวม | `100` |
| `data[].vulnerable_groups_cared` | number | จำนวนกลุ่มเปราะบางได้รับการดูแล | `80` |
| `data[].clean_room_usage` | number | จำนวนผู้ใช้ห้องปลอดฝุ่น | `20` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "success": false,
  "message": "Invalid province code(s): 99. Allowed Region 1 provinces: 50, 51, 52, 54, 55, 56, 57, 58"
}
```


<a id="post-api-region1-export-health"></a>

### 92. POST `/api/region1_export/health`

รับสรุปการดูแลกลุ่มเปราะบางรายจังหวัด

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `start_date` | body | string | ไม่ | วันที่เริ่มต้น ค.ศ. รวมวันดังกล่าว | `"2026-12-01"` |
| `end_date` | body | string | ไม่ | วันที่สิ้นสุด ค.ศ. รวมวันดังกล่าว | `"2026-12-07"` |
| `provinces` | body | array | ไม่ | รหัสจังหวัดเดียว หลายรหัส หรือข้อความคั่นจุลภาค | `["50","51"]` |
| `page` | body | number | ไม่ | หน้าปัจจุบัน | `1` |
| `limit` | body | number | ไม่ | จำนวนต่อหน้า | `2` |
| `PROVINCES` | body | string \| number \| array | ไม่ | ชื่อพิมพ์ใหญ่ของตัวกรองจังหวัด ใช้รูปแบบเดียวกับ provinces | `["50","51"]` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/region1_export/health
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/region1_export/health' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-region1-export-health.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-07",
  "provinces": [
    "50",
    "51"
  ],
  "page": 1,
  "limit": 2
}
```


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "success": true,
  "data": [
    {
      "province_id": "50",
      "report_date": "2026-12-01",
      "target_small_child": 30,
      "care_small_child": 20,
      "target_pregnant": 10,
      "care_pregnant": 8,
      "target_elderly": 60,
      "care_elderly": 52,
      "clean_room_users": 20
    }
  ],
  "pagination": {
    "total": 1,
    "current_page": 1,
    "per_page": 2,
    "last_page": 1
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `success` | boolean | ผลการทำรายการ | `true` |
| `data[].province_id` | string | รหัสจังหวัด | `"50"` |
| `data[].report_date` | string | วันที่รายงาน | `"2026-12-01"` |
| `data[].target_small_child` | number | เป้าหมายเด็กเล็ก | `30` |
| `data[].care_small_child` | number | เด็กเล็กที่ได้รับการดูแล | `20` |
| `data[].target_pregnant` | number | เป้าหมายหญิงตั้งครรภ์ | `10` |
| `data[].care_pregnant` | number | หญิงตั้งครรภ์ที่ได้รับการดูแล | `8` |
| `data[].target_elderly` | number | เป้าหมายผู้สูงอายุ | `60` |
| `data[].care_elderly` | number | ผู้สูงอายุที่ได้รับการดูแล | `52` |
| `data[].clean_room_users` | number | จำนวนผู้ใช้ห้องปลอดฝุ่น | `20` |
| `pagination.total` | number | จำนวนรายการทั้งหมด | `1` |
| `pagination.current_page` | number | หน้าปัจจุบัน | `1` |
| `pagination.per_page` | number | จำนวนต่อหน้า | `2` |
| `pagination.last_page` | number | หน้าสุดท้าย | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "success": false,
  "message": "Invalid province code(s): 99. Allowed Region 1 provinces: 50, 51, 52, 54, 55, 56, 57, 58"
}
```


<a id="post-api-smog-import"></a>

### 93. POST `/api/smog_import`

ส่งชุดข้อมูลนำเข้าแบบดั้งเดิม

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `data` | body | string | ใช่ | ข้อความ Base64 ของ JSON อาร์เรย์ที่บีบอัด GZIP และจัดรูปแบบ AES-256-CBC ตามระบบนำเข้า | `"<PAYLOAD_BASE64>"` |
| `method` | body | integer | ไม่ | รหัสวิธีนำเข้า ค่าเริ่มต้น 0 ใน /smog_import และ 1 ใน /smog_import_v2 | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/smog_import
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/smog_import' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-smog-import.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "data": "<PAYLOAD_BASE64>",
  "method": 0
}
```


**ตัวอย่างระเบียนก่อนจัดรูปแบบเป็น payload**

ค่า `<PAYLOAD_BASE64>` ในคำขอแสดงตำแหน่งข้อความ payload; รายการที่นำเข้ามีโครงสร้างดังนี้


```json
[
  {
    "hospcode": "99999",
    "pid": "TEST-P001",
    "birth": "1990-01-01",
    "sex": "1",
    "addrcode": "500101",
    "hn": "TEST-HN001",
    "seq": "TEST-SEQ001",
    "date_serv": "2026-12-01",
    "diagtype": 1,
    "diagcode": "J449",
    "clinic": "01",
    "provider": "TEST-PROVIDER",
    "d_update": "2026-12-01T02:00:00.000Z",
    "cid": "0000000000000000000000000000000000000000000000000000000000000000",
    "appoint": "N",
    "admit": "N",
    "er": "N"
  }
]
```


| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].pid` | string | รหัสบุคคล | `"TEST-P001"` |
| `[].birth` | string | วันเกิด ค.ศ. | `"1990-01-01"` |
| `[].sex` | string | เพศ | `"1"` |
| `[].addrcode` | string | รหัสที่อยู่ | `"500101"` |
| `[].hn` | string | เลขระเบียนผู้รับบริการตัวอย่าง | `"TEST-HN001"` |
| `[].seq` | string | ลำดับการรับบริการ | `"TEST-SEQ001"` |
| `[].date_serv` | string | วันที่รับบริการ | `"2026-12-01"` |
| `[].diagtype` | number | ประเภทการวินิจฉัย | `1` |
| `[].diagcode` | string | รหัสวินิจฉัยโรค | `"J449"` |
| `[].clinic` | string | รหัสคลินิก | `"01"` |
| `[].provider` | string | รหัสผู้ให้บริการ | `"TEST-PROVIDER"` |
| `[].d_update` | string | วันเวลาปรับปรุงข้อมูล | `"2026-12-01T02:00:00.000Z"` |
| `[].cid` | string | รหัสอ้างอิงบุคคลตัวอย่าง | `"0000000000000000000000000000000000000000000000000000000000000000"` |
| `[].appoint` | string | การนัดหมาย Y หรือ N | `"N"` |
| `[].admit` | string | การรับไว้รักษา Y หรือ N | `"N"` |
| `[].er` | string | บริการฉุกเฉิน Y หรือ N | `"N"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Data received and stored successfully.",
  "records_imported": 1
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Data received and stored successfully."` |
| `records_imported` | number | จำนวนระเบียนที่นำเข้า | `1` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "message": "Data should be an array of records."
}
```


<a id="get-api-smog-import-records"></a>

### 94. GET `/api/smog_import/records`

รับรายการข้อมูลนำเข้า

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/smog_import/records
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/smog_import/records'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
[
  {
    "hospcode": "99999",
    "pid": "TEST-P001",
    "birth": "1990-01-01",
    "sex": "1",
    "addrcode": "500101",
    "hn": "TEST-HN001",
    "seq": "TEST-SEQ001",
    "date_serv": "2026-12-01",
    "diagtype": 1,
    "diagcode": "J449",
    "clinic": "01",
    "provider": "TEST-PROVIDER",
    "d_update": "2026-12-01T02:00:00.000Z",
    "cid": "0000000000000000000000000000000000000000000000000000000000000000",
    "appoint": "N",
    "admit": "N",
    "er": "N"
  }
]
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].pid` | string | รหัสบุคคล | `"TEST-P001"` |
| `[].birth` | string | วันเกิด ค.ศ. | `"1990-01-01"` |
| `[].sex` | string | เพศ | `"1"` |
| `[].addrcode` | string | รหัสที่อยู่ | `"500101"` |
| `[].hn` | string | เลขระเบียนผู้รับบริการตัวอย่าง | `"TEST-HN001"` |
| `[].seq` | string | ลำดับการรับบริการ | `"TEST-SEQ001"` |
| `[].date_serv` | string | วันที่รับบริการ | `"2026-12-01"` |
| `[].diagtype` | number | ประเภทการวินิจฉัย | `1` |
| `[].diagcode` | string | รหัสวินิจฉัยโรค | `"J449"` |
| `[].clinic` | string | รหัสคลินิก | `"01"` |
| `[].provider` | string | รหัสผู้ให้บริการ | `"TEST-PROVIDER"` |
| `[].d_update` | string | วันเวลาปรับปรุงข้อมูล | `"2026-12-01T02:00:00.000Z"` |
| `[].cid` | string | รหัสอ้างอิงบุคคลตัวอย่าง | `"0000000000000000000000000000000000000000000000000000000000000000"` |
| `[].appoint` | string | การนัดหมาย Y หรือ N | `"N"` |
| `[].admit` | string | การรับไว้รักษา Y หรือ N | `"N"` |
| `[].er` | string | บริการฉุกเฉิน Y หรือ N | `"N"` |


**ตัวอย่างข้อมูลตอบกลับเมื่อไม่สำเร็จ — HTTP 500**


```json
{
  "message": "Internal server error."
}
```


<a id="post-api-smog-import-v2"></a>

### 95. POST `/api/smog_import_v2`

ส่งชุดข้อมูลนำเข้าและรับรหัสอ้างอิงคำขอ

**พารามิเตอร์**

| ชื่อ | ตำแหน่ง | ชนิด | ต้องส่ง | รายละเอียด | ตัวอย่าง |
| --- | --- | --- | --- | --- | --- |
| `data` | body | string | ใช่ | ข้อความ Base64 ของ JSON อาร์เรย์ที่บีบอัด GZIP และจัดรูปแบบ AES-256-CBC ตามระบบนำเข้า | `"<PAYLOAD_BASE64>"` |
| `method` | body | integer | ไม่ | รหัสวิธีนำเข้า ค่าเริ่มต้น 0 ใน /smog_import และ 1 ใน /smog_import_v2 | `1` |


**ตัวอย่าง URL**


```text
http://localhost:3000/api/smog_import_v2
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request POST 'http://localhost:3000/api/smog_import_v2' --header 'Content-Type: application/json' --data-binary '@docs/api/requests/post-api-smog-import-v2.json'
```


**ตัวอย่าง JSON ที่ส่ง**


```json
{
  "data": "<PAYLOAD_BASE64>",
  "method": 1
}
```


**ตัวอย่างระเบียนก่อนจัดรูปแบบเป็น payload**

ค่า `<PAYLOAD_BASE64>` ในคำขอแสดงตำแหน่งข้อความ payload; รายการที่นำเข้ามีโครงสร้างดังนี้


```json
[
  {
    "hospcode": "99999",
    "pid": "TEST-P001",
    "birth": "1990-01-01",
    "sex": "1",
    "addrcode": "500101",
    "hn": "TEST-HN001",
    "seq": "TEST-SEQ001",
    "date_serv": "2026-12-01",
    "diagtype": 1,
    "diagcode": "J449",
    "clinic": "01",
    "provider": "TEST-PROVIDER",
    "d_update": "2026-12-01T02:00:00.000Z",
    "cid": "0000000000000000000000000000000000000000000000000000000000000000",
    "appoint": "N",
    "admit": "N",
    "er": "N"
  }
]
```


| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `[].hospcode` | string | รหัสหน่วยบริการ | `"99999"` |
| `[].pid` | string | รหัสบุคคล | `"TEST-P001"` |
| `[].birth` | string | วันเกิด ค.ศ. | `"1990-01-01"` |
| `[].sex` | string | เพศ | `"1"` |
| `[].addrcode` | string | รหัสที่อยู่ | `"500101"` |
| `[].hn` | string | เลขระเบียนผู้รับบริการตัวอย่าง | `"TEST-HN001"` |
| `[].seq` | string | ลำดับการรับบริการ | `"TEST-SEQ001"` |
| `[].date_serv` | string | วันที่รับบริการ | `"2026-12-01"` |
| `[].diagtype` | number | ประเภทการวินิจฉัย | `1` |
| `[].diagcode` | string | รหัสวินิจฉัยโรค | `"J449"` |
| `[].clinic` | string | รหัสคลินิก | `"01"` |
| `[].provider` | string | รหัสผู้ให้บริการ | `"TEST-PROVIDER"` |
| `[].d_update` | string | วันเวลาปรับปรุงข้อมูล | `"2026-12-01T02:00:00.000Z"` |
| `[].cid` | string | รหัสอ้างอิงบุคคลตัวอย่าง | `"0000000000000000000000000000000000000000000000000000000000000000"` |
| `[].appoint` | string | การนัดหมาย Y หรือ N | `"N"` |
| `[].admit` | string | การรับไว้รักษา Y หรือ N | `"N"` |
| `[].er` | string | บริการฉุกเฉิน Y หรือ N | `"N"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "message": "Data imported successfully",
  "records_imported": 1,
  "request_id": "00000000-0000-4000-8000-000000000001"
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `message` | string | ข้อความตอบกลับ | `"Data imported successfully"` |
| `records_imported` | number | จำนวนระเบียนที่นำเข้า | `1` |
| `request_id` | string | รหัสอ้างอิงคำขอ | `"00000000-0000-4000-8000-000000000001"` |


**ตัวอย่างข้อมูลตอบกลับ — HTTP 400**


```json
{
  "message": "Missing data payload"
}
```


## 5. ระบบเอกสารและสถานะ

<a id="get-api-health"></a>

### 96. GET `/api/health`

รับสถานะโปรเซส API

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api/health
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api/health'
```


**Request body:** ไม่มี

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "status": "API is running."
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `status` | string | สถานะกิจกรรม | `"API is running."` |


<a id="get-api-docs-json"></a>

### 97. GET `/api-docs.json`

รับเอกสาร OpenAPI JSON

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api-docs.json
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api-docs.json'
```


**Request body:** ไม่มี

ตัวอย่างตอบกลับด้านล่างแสดงส่วนสำคัญของเอกสาร JSON เพื่ออธิบายโครงสร้าง

**ตัวอย่างข้อมูลตอบกลับ — HTTP 200**


```json
{
  "openapi": "3.0.0",
  "info": {
    "title": "API ระบบเฝ้าระวังหมอกควันและสุขภาพ เขตสุขภาพที่ 1",
    "version": "2.0.0"
  },
  "paths": {
    "/api/public/v2/provinces": {
      "get": {
        "summary": "รายชื่อจังหวัดเขตสุขภาพที่ 1"
      }
    }
  }
}
```


**ฟิลด์ในข้อมูลตอบกลับตัวอย่าง**

| ฟิลด์ | ชนิดในตัวอย่าง | คำอธิบาย | ค่าตัวอย่าง |
| --- | --- | --- | --- |
| `openapi` | string | ข้อมูล openapi | `"3.0.0"` |
| `info.title` | string | ข้อมูล title | `"API ระบบเฝ้าระวังหมอกควันและสุขภาพ เขตสุขภาพที่ 1"` |
| `info.version` | string | ข้อมูล version | `"2.0.0"` |
| `paths./api/public/v2/provinces.get.summary` | string | ข้อมูล summary | `"รายชื่อจังหวัดเขตสุขภาพที่ 1"` |


<a id="get-api-docs"></a>

### 98. GET `/api-docs/`

เปิดหน้าเอกสาร Swagger UI

**พารามิเตอร์**

ไม่มีพารามิเตอร์ Path, Query หรือ JSON body สำหรับ route นี้


**ตัวอย่าง URL**


```text
http://localhost:3000/api-docs/
```


**ตัวอย่างคำขอ**


```powershell
curl.exe --request GET 'http://localhost:3000/api-docs/'
```


**Request body:** ไม่มี

**ตัวอย่างเอกสาร HTML แบบย่อ — HTTP 200**


```html
<!DOCTYPE html>
<html lang="th"><head><title>เอกสาร API</title></head><body>Swagger UI</body></html>
```


## 6. ตัวอย่างใช้รูปภาพและ PDF ในหน้าเว็บ


```html
<img src="http://localhost:3000/api/public/v2/images/1001" alt="ภาพกิจกรรมตัวอย่าง" />
<a href="http://localhost:3000/api/public/v2/files/1002" target="_blank" rel="noopener">เปิดเอกสาร PDF</a>
```


ค่า `image_url` และ `file_url` เป็น URL เต็มที่เปิดได้ทันที ใช้ `image_url` สำหรับรูปภาพ และ `file_url` สำหรับไฟล์แนบทั้งรูปภาพ/PDF; `attachments` ของมาตรการ 1 รวมไฟล์ทั้งสองประเภท ส่วน `images` มีเฉพาะรูปภาพ

## 7. ไฟล์ประกอบและการปรับปรุงคู่มือ

นำเข้า `docs/api/APISmog.postman_collection.json` ใน Postman แล้วตั้งค่า `baseUrl` ตามเซิร์ฟเวอร์ที่ใช้งาน แต่ละรายการมี request และตัวอย่าง response ครบตามคู่มือ

ตัวอย่างทั้งหมดใช้สำหรับอธิบายรูปแบบการใช้งาน


```bash
node scripts/generate-api-manual.js
node scripts/verify-api-manual.js
```

