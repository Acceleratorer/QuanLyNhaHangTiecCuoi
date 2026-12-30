-- Khi chưa có bản ghi lịch sử, chỉ có thể dùng tên hiện tại của danh mục.
BEGIN;

ALTER TABLE bookings ADD COLUMN hall_name TEXT, ADD COLUMN shift_name TEXT;
UPDATE bookings AS b
SET hall_name = h.name, shift_name = s.name
FROM halls AS h, shifts AS s
WHERE b.hall_id = h.id AND b.shift_id = s.id;
ALTER TABLE bookings ALTER COLUMN hall_name SET NOT NULL, ALTER COLUMN shift_name SET NOT NULL;

ALTER TABLE booking_dishes ADD COLUMN dish_name TEXT;
UPDATE booking_dishes AS d SET dish_name = m.name FROM dishes AS m WHERE m.id = d.dish_id;
ALTER TABLE booking_dishes ALTER COLUMN dish_name SET NOT NULL;

-- Ưu tiên tên trên hóa đơn đã phát hành nếu có.
ALTER TABLE booking_services ADD COLUMN service_name TEXT;
UPDATE booking_services AS b
SET service_name = COALESCE((
  SELECT d.service_name
  FROM invoices AS i JOIN invoice_details AS d ON d.invoice_id = i.id
  WHERE i.booking_id = b.booking_id AND d.service_id = b.service_id
), s.name)
FROM services AS s WHERE s.id = b.service_id;
ALTER TABLE booking_services ALTER COLUMN service_name SET NOT NULL;

COMMIT;
