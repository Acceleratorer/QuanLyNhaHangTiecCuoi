-- Giữ tên loại sảnh trên phiếu khi sảnh được chuyển loại.
ALTER TABLE bookings ADD COLUMN hall_type_name TEXT;
UPDATE bookings AS b SET hall_type_name = t.name
FROM halls AS h JOIN hall_types AS t ON t.id = h.hall_type_id
WHERE b.hall_id = h.id;
ALTER TABLE bookings ALTER COLUMN hall_type_name SET NOT NULL;
