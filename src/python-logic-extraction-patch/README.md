# Python Logic Extraction Patch

Patch นี้สร้างไว้สำหรับ repo:

`llitasomphanth-hub/pap4nz` commit `fabd94da521eba31fc79b83fc3ed9819af710117`

โฟกัส: แยก Python logic ทั้งหมดจากโฟลเดอร์ `papxnz_web รวมไฟล์เว็บล่าสุด` ออกเป็น domain folders โดยไม่เปลี่ยน business logic เดิม

## วิธีใช้

1. คัดลอกโฟลเดอร์ `python-logic-extraction-patch` นี้ไปไว้ที่ root ของ repo GitHub
2. เปิด terminal ที่ root repo
3. รัน:

```bash
python python-logic-extraction-patch/scripts/split_python_logic.py
```

4. จะได้โฟลเดอร์ใหม่:

```text
papxnz_logic_split/
  api/
  alerts/
  auth/
  bot/
  core/
  finance/
  frontend/
  packages/
  payments/
  security/
```

## หลักการแยก

- Copy logic เดิมแบบ preserve source เพื่อไม่ให้พัง
- แยกตาม domain ก่อน ไม่ rewrite function ภายในไฟล์ใหญ่ทันที
- สร้าง `__init__.py` ให้ทุก folder พร้อมนำไป refactor ต่อ
- ไม่ลบไฟล์ Python เดิม เพื่อให้ repo ยังรันแบบเดิมได้

## ไฟล์ Python ที่ครอบคลุม

รวม 15 ไฟล์:

- `alert_logic.py`
- `auth_logic.py`
- `bot.py`
- `db_logic.py`
- `decision_api.py`
- `finance_logic.py`
- `frontend_status_v.py`
- `package_config.py`
- `packages_v.py`
- `payment_confirm_v.py`
- `random_game.py`
- `result_api.py`
- `send_buttons_module.py`
- `spam_keyword_filter.py`
- `webapp.py`

## ขั้นถัดไปที่แนะนำ

หลังจาก split แล้ว ค่อยเริ่ม refactor ไฟล์ใหญ่ เช่น `bot.py`, `decision_api.py`, `payment_confirm_v.py`, `webapp.py` ออกเป็น service/router/repository ย่อยทีละ domain เพื่อหลีกเลี่ยงการทำให้ระบบเดิมเสีย