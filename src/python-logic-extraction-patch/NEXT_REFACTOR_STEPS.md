# Next Refactor Steps

หลังจากรัน split script แล้ว ให้ค่อย refactor ต่อแบบปลอดภัยตามนี้

## 1. Core imports

ปรับ module ที่ใช้ฐานข้อมูลให้ import จาก:

```python
from papxnz_logic_split.core.db_logic import execute, fetch_all, fetch_one
```

แทน import เดิมจาก root เมื่อพร้อมย้ายจริง

## 2. Break large modules by responsibility

### `bot/bot.py`

แนะนำแยกต่อเป็น:

```text
bot/
  handlers/admin.py
  handlers/tickets.py
  handlers/payments.py
  handlers/callbacks.py
  services/ban_service.py
  services/ticket_service.py
  services/payment_notify_service.py
```

### `payments/decision_api.py`

แนะนำแยกต่อเป็น:

```text
payments/
  voucher_client.py
  decision_service.py
  ledger_repository.py
  balance_service.py
  review_service.py
  routes/decision_routes.py
```

### `payments/payment_confirm_v.py`

แนะนำแยกต่อเป็น:

```text
payments/
  attempt_repository.py
  attempt_service.py
  invite_service.py
  payment_pages.py
  routes/payment_routes.py
```

### `api/webapp.py`

แนะนำแยกต่อเป็น:

```text
api/
  routes/admin_routes.py
  routes/package_routes.py
  routes/webhook_routes.py
  pages/private_fastapi_page.py
  services/result_matcher_service.py
```

## 3. Migration safety checklist

- ทำ branch ใหม่ก่อน refactor
- split/copy ก่อน แล้วค่อยเปลี่ยน import ทีละ module
- หลังย้ายแต่ละ domain ให้ run app/test ทันที
- ห้ามลบไฟล์เดิมจนกว่า route/import ใหม่ทำงานครบ