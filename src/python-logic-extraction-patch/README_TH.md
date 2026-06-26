# คู่มือภาษาไทย: แยกลอจิก Python

ผมจัด patch นี้ให้เป็นแบบปลอดภัยที่สุด: ไม่ rewrite logic เดิม แต่คัดลอกไฟล์ Python ทั้งหมดไปจัดหมวดใหม่ก่อน

## ได้อะไร

เมื่อรัน script จะได้โฟลเดอร์ `papxnz_logic_split` ที่แบ่งเป็น:

- `core` — database helpers
- `auth` — auth context
- `finance` — finance context
- `alerts` — alert logic
- `payments` — payment / voucher / decision logic
- `packages` — package config และ package page
- `bot` — Telegram bot, buttons, random game
- `security` — spam keyword filter
- `api` — FastAPI / result API / webapp routes
- `frontend` — frontend template/status context

## คำสั่ง

```bash
python python-logic-extraction-patch/scripts/split_python_logic.py
```

## หมายเหตุ

ไฟล์ใหญ่ที่สุดยังถูก preserve ไว้ก่อน เช่น `bot.py`, `decision_api.py`, `payment_confirm_v.py`, `webapp.py` เพื่อไม่ให้ระบบพังจากการ refactor ครั้งเดียว หลังจากนี้ค่อยแยก function ภายในเป็น service/router/repository ต่อได้