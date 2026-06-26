# Python Module Map

## Source directory

`papxnz_web รวมไฟล์เว็บล่าสุด/`

## Target structure

| Source file | Target file | Domain | Notes |
| --- | --- | --- | --- |
| `db_logic.py` | `papxnz_logic_split/core/db_logic.py` | Core DB | SQLite connection helpers: `get_conn`, `fetch_one`, `fetch_all`, `execute` |
| `auth_logic.py` | `papxnz_logic_split/auth/auth_logic.py` | Auth | Auth context/config helpers |
| `finance_logic.py` | `papxnz_logic_split/finance/finance_logic.py` | Finance | Finance context/config helpers |
| `alert_logic.py` | `papxnz_logic_split/alerts/alert_logic.py` | Alerts | Alert tables, admin notify, alert recording, handled status |
| `decision_api.py` | `papxnz_logic_split/payments/decision_api.py` | Payment Decision | Voucher / payment decision API, review, balance checks, ledger logs |
| `payment_confirm_v.py` | `papxnz_logic_split/payments/payment_confirm_v.py` | Payment Confirm | Payment attempt flow, voucher redeem, payment pages/routes |
| `package_config.py` | `papxnz_logic_split/packages/package_config.py` | Packages | Package plan dataclass and package loading |
| `packages_v.py` | `papxnz_logic_split/packages/packages_v.py` | Packages UI/API | Package page, editor config, package routes |
| `bot.py` | `papxnz_logic_split/bot/bot.py` | Telegram Bot | Main bot handlers, tickets, admin notify, payments, callbacks |
| `send_buttons_module.py` | `papxnz_logic_split/bot/send_buttons_module.py` | Telegram Bot | Send-with-buttons command and join request handler |
| `random_game.py` | `papxnz_logic_split/bot/random_game.py` | Telegram Bot | Random game image picker and callbacks |
| `spam_keyword_filter.py` | `papxnz_logic_split/security/spam_keyword_filter.py` | Security | Spam keyword normalization and ban handler |
| `result_api.py` | `papxnz_logic_split/api/result_api.py` | Result API | Public result query/feed endpoints |
| `webapp.py` | `papxnz_logic_split/api/webapp.py` | Web App/API | FastAPI admin/private pages, webhooks, package overlays |
| `frontend_status_v.py` | `papxnz_logic_split/frontend/frontend_status_v.py` | Frontend Context | Template/status context helpers |

## Refactor priority

1. `bot.py` — 4,156 lines, 129 top-level functions
2. `decision_api.py` — 3,616 lines, 98 top-level functions
3. `payment_confirm_v.py` — 3,224 lines, 40 top-level functions
4. `webapp.py` — 2,328 lines, 55 top-level functions
5. `packages_v.py` — 3,362 lines, 16 top-level functions

## Safe migration rule

เริ่มจาก copy source เดิมไป target domain ก่อน แล้วค่อยเปลี่ยน import ทีละส่วนใน branch ใหม่ ไม่ควร rewrite ทั้งระบบใน commit เดียว