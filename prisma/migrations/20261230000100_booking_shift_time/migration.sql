-- Giữ giờ ca trên phiếu khi danh mục ca thay đổi.
ALTER TABLE bookings ADD COLUMN shift_time TEXT;
UPDATE bookings AS b SET shift_time = s.time FROM shifts AS s WHERE b.shift_id = s.id;
ALTER TABLE bookings ALTER COLUMN shift_time SET NOT NULL;
