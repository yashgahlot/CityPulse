INSERT INTO roles (name, description)
VALUES
  ('admin', 'Full administrative access to users, departments, analytics, and workflows'),
  ('staff', 'Internal municipal employee assigned to service requests'),
  ('citizen', 'Resident account for submitting and tracking service requests')
ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO departments (name, code, description, contact_email)
VALUES
  ('Public Works', 'PW', 'Roads, pavement, signage, and right-of-way operations', 'publicworks@harborview.gov'),
  ('Sanitation', 'SAN', 'Garbage collection, illegal dumping, and litter response', 'sanitation@harborview.gov'),
  ('Water Services', 'WTR', 'Water main issues, hydrants, and drainage concerns', 'water@harborview.gov'),
  ('Parks & Recreation', 'PRK', 'Playgrounds, green spaces, and urban forestry', 'parks@harborview.gov'),
  ('Traffic Engineering', 'TRF', 'Signals, street lights, and traffic calming', 'traffic@harborview.gov')
ON CONFLICT (code) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  contact_email = EXCLUDED.contact_email;

INSERT INTO service_categories (slug, name, description, department_id, default_priority, sla_hours)
VALUES
  ('pothole', 'Pothole Repair', 'Roadway potholes and asphalt failures', (SELECT id FROM departments WHERE code = 'PW'), 'high', 48),
  ('garbage', 'Garbage Collection', 'Missed pickups, overflowing bins, and bulk waste', (SELECT id FROM departments WHERE code = 'SAN'), 'medium', 72),
  ('water-leak', 'Water Leak', 'Water main breaks, hydrant leaks, and standing water', (SELECT id FROM departments WHERE code = 'WTR'), 'high', 24),
  ('streetlight', 'Street Light Outage', 'Darkened street lights and signal visibility issues', (SELECT id FROM departments WHERE code = 'TRF'), 'medium', 96),
  ('park-maintenance', 'Park Maintenance', 'Damaged equipment, debris, and landscaping needs', (SELECT id FROM departments WHERE code = 'PRK'), 'low', 120)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  department_id = EXCLUDED.department_id,
  default_priority = EXCLUDED.default_priority,
  sla_hours = EXCLUDED.sla_hours;

INSERT INTO users (role_id, department_id, first_name, last_name, email, password_hash, phone, is_active)
VALUES
  ((SELECT id FROM roles WHERE name = 'admin'), NULL, 'Avery', 'Cole', 'admin@harborview.gov', 'scrypt$9e1c58b3055076da142f3a40fb22a35b$9f3310551cfa823b193ee3d41420d4b146f257e1cbf9a5e86f33bc92c68ea27b7794c54c382763f23d9ae0e544a6f6d15f38ce5ab2bea5ec3268c27ad2be8618', '902-555-1000', TRUE),
  ((SELECT id FROM roles WHERE name = 'staff'), (SELECT id FROM departments WHERE code = 'PW'), 'Noah', 'Bennett', 'pw.staff@harborview.gov', 'scrypt$2b26086a8d211be8dd4217b678337c5f$132776053bb44a2e1c32db1c5693404ae145d3ac64da9c6352a0828ca13c1939860a42eb8a19b5cb43e9d73aa768bb43c96adc28528a784a6ebcd17fb680c011', '902-555-2001', TRUE),
  ((SELECT id FROM roles WHERE name = 'staff'), (SELECT id FROM departments WHERE code = 'SAN'), 'Mia', 'Patel', 'san.staff@harborview.gov', 'scrypt$435030dd93202610caace1b29948a9d7$dd17dd7db57a37a3407c07d0acadb3a083afdb7f02244fb126075da057e5b8da86e2bd6a3da42a0f1c3330523e190170867e402c2749becd5b1a834703f4aedc', '902-555-2002', TRUE),
  ((SELECT id FROM roles WHERE name = 'staff'), (SELECT id FROM departments WHERE code = 'WTR'), 'Owen', 'Li', 'water.staff@harborview.gov', 'scrypt$9f5f8ce7c7d9940dd500cb38ef6b027d$61cf49ab29ca02f7c3e49a2a24135d09183b42594ae8a9846a730846d92255545f214fd942cd2acbe5bc4a448129d02468086f9631bf3f283a8c83ad19af7f40', '902-555-2003', TRUE),
  ((SELECT id FROM roles WHERE name = 'staff'), (SELECT id FROM departments WHERE code = 'TRF'), 'Ella', 'Martinez', 'traffic.staff@harborview.gov', 'scrypt$6a6820bf601d570587e61fcb818ea4a6$24b4d2e68d0e1ed0b4a0b0de9858727f626cf0e464641e7239f46425f5ab67aa3fa71615863a169673d7e431b0968855ca96a875324f08d941a15a29a7a7d23e', '902-555-2004', TRUE),
  ((SELECT id FROM roles WHERE name = 'citizen'), NULL, 'Jordan', 'Hayes', 'citizen@harborview.gov', 'scrypt$a55cd53ec50ba40df5c1332ac24cb4c1$5c28433afee168c3faf8684e5ee868a717bc8b8b39c4f2d694f1e0a37dd698c1fbfc3ef79ee8ca0c94adb09a18a40246bdc570e369dc4269622ab331f833f7fe', '902-555-3000', TRUE)
ON CONFLICT (email) DO UPDATE
SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  role_id = EXCLUDED.role_id,
  department_id = EXCLUDED.department_id,
  password_hash = EXCLUDED.password_hash,
  phone = EXCLUDED.phone,
  is_active = EXCLUDED.is_active;

INSERT INTO requests (
  request_code,
  title,
  description,
  category_id,
  citizen_id,
  department_id,
  assigned_to,
  status,
  priority,
  address_line,
  latitude,
  longitude,
  submitted_at,
  assigned_at,
  in_progress_at,
  resolved_at,
  due_at
)
VALUES
  (
    'MSR-20260326-1001',
    'Large pothole near school crossing',
    'A deep pothole has opened in the westbound lane and cars are swerving into the crosswalk.',
    (SELECT id FROM service_categories WHERE slug = 'pothole'),
    (SELECT id FROM users WHERE email = 'citizen@harborview.gov'),
    (SELECT id FROM departments WHERE code = 'PW'),
    (SELECT id FROM users WHERE email = 'pw.staff@harborview.gov'),
    'in_progress',
    'high',
    '142 Harbour Avenue',
    44.648800,
    -63.575200,
    NOW() - INTERVAL '30 hours',
    NOW() - INTERVAL '29 hours',
    NOW() - INTERVAL '24 hours',
    NULL,
    NOW() + INTERVAL '18 hours'
  ),
  (
    'MSR-20260325-1042',
    'Missed garbage pickup on Cedar Street',
    'Organic waste and recycling were not collected for this block during the scheduled route.',
    (SELECT id FROM service_categories WHERE slug = 'garbage'),
    (SELECT id FROM users WHERE email = 'citizen@harborview.gov'),
    (SELECT id FROM departments WHERE code = 'SAN'),
    (SELECT id FROM users WHERE email = 'san.staff@harborview.gov'),
    'assigned',
    'medium',
    '55 Cedar Street',
    44.651100,
    -63.582900,
    NOW() - INTERVAL '18 hours',
    NOW() - INTERVAL '17 hours',
    NULL,
    NULL,
    NOW() + INTERVAL '54 hours'
  ),
  (
    'MSR-20260322-0874',
    'Hydrant leaking continuously',
    'Water is pooling around the hydrant and running down the storm drain all day.',
    (SELECT id FROM service_categories WHERE slug = 'water-leak'),
    (SELECT id FROM users WHERE email = 'citizen@harborview.gov'),
    (SELECT id FROM departments WHERE code = 'WTR'),
    (SELECT id FROM users WHERE email = 'water.staff@harborview.gov'),
    'resolved',
    'high',
    '9 Birch Crescent',
    44.660200,
    -63.588100,
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days' + INTERVAL '10 minutes',
    NOW() - INTERVAL '4 days 20 hours',
    NOW() - INTERVAL '4 days 6 hours',
    NOW() - INTERVAL '4 days'
  )
ON CONFLICT (request_code) DO NOTHING;

INSERT INTO request_comments (request_id, user_id, body, is_internal)
VALUES
  (
    (SELECT id FROM requests WHERE request_code = 'MSR-20260326-1001'),
    (SELECT id FROM users WHERE email = 'pw.staff@harborview.gov'),
    'Crew inspection completed. Asphalt patch scheduled for first shift tomorrow.',
    TRUE
  ),
  (
    (SELECT id FROM requests WHERE request_code = 'MSR-20260325-1042'),
    (SELECT id FROM users WHERE email = 'san.staff@harborview.gov'),
    'Route supervisor notified. Extra collection vehicle added to tomorrow morning run.',
    TRUE
  ),
  (
    (SELECT id FROM requests WHERE request_code = 'MSR-20260322-0874'),
    (SELECT id FROM users WHERE email = 'citizen@harborview.gov'),
    'Thank you. The leak looks contained now.',
    FALSE
  )
ON CONFLICT DO NOTHING;

INSERT INTO audit_logs (request_id, user_id, action, entity_type, entity_id, old_value, new_value, metadata)
VALUES
  (
    (SELECT id FROM requests WHERE request_code = 'MSR-20260326-1001'),
    (SELECT id FROM users WHERE email = 'admin@harborview.gov'),
    'request_auto_routed',
    'request',
    'MSR-20260326-1001',
    NULL,
    jsonb_build_object('department', 'Public Works', 'assignedTo', 'pw.staff@harborview.gov'),
    jsonb_build_object('source', 'category-routing')
  ),
  (
    (SELECT id FROM requests WHERE request_code = 'MSR-20260322-0874'),
    (SELECT id FROM users WHERE email = 'water.staff@harborview.gov'),
    'status_changed',
    'request',
    'MSR-20260322-0874',
    jsonb_build_object('status', 'in_progress'),
    jsonb_build_object('status', 'resolved'),
    jsonb_build_object('summary', 'Valve issue isolated and repaired')
  )
ON CONFLICT DO NOTHING;

INSERT INTO notifications (user_id, request_id, type, title, message, is_read)
VALUES
  (
    (SELECT id FROM users WHERE email = 'pw.staff@harborview.gov'),
    (SELECT id FROM requests WHERE request_code = 'MSR-20260326-1001'),
    'assignment',
    'New high-priority roadway request',
    'MSR-20260326-1001 has been routed to Public Works and assigned to you.',
    FALSE
  ),
  (
    (SELECT id FROM users WHERE email = 'citizen@harborview.gov'),
    (SELECT id FROM requests WHERE request_code = 'MSR-20260322-0874'),
    'status',
    'Request resolved',
    'Your water leak request MSR-20260322-0874 has been marked as resolved.',
    TRUE
  )
ON CONFLICT DO NOTHING;
