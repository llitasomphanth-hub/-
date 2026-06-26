# VIP Alert Admin Patch

คัดลอกไฟล์ในโฟลเดอร์นี้ไปทับ path เดิมใน repo GitHub ของคุณ โดยให้วางใต้โฟลเดอร์ `src/` ของโปรเจกต์ Base44/Vite

## Files

- `entities/Alert.json`
- `pages/Alerts`
- `components/alerts/AlertFilters`
- `components/alerts/AlertCard`
- `components/alerts/AlertDetailPanel`
- `components/alerts/AlertFailureDetails`
- `components/alerts/AlertResolutionControls`
- `components/alerts/AlertForm`
- `components/ui/StatusBadge`

## วิธีใช้

1. เปิด repo เดิมใน GitHub หรือเครื่องคุณ
2. คัดลอกไฟล์จากโฟลเดอร์นี้ไปไว้ใน `src/` ตาม path ที่ระบุ
3. Commit และ push เข้า repo เดิม
4. ถ้าใช้ Base44 2-way sync ให้ merge เข้า branch `main