# PackMate – Working Backend & Frontend Features

## Database setup

1. Create MySQL database: `packmate`
2. Run the schema: `Backend/database/schema.sql` (creates users, admin, companies, bookings, booking_items, payments, reviews, chat_messages)
3. Default admin: `admin@packmate.com` / `admin123`

---

## Backend APIs

### Auth (unchanged)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/userLogin` | User login (plain text) |
| POST | `/api/auth/adminLogin` | Admin login (plain text) |
| POST | `/api/add/addUser` | User signup |

### PackMate (`/api/packmate/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/packmate/companies` | Add company |
| GET | `/api/packmate/companies?location=` | Get companies (filter by location) |
| POST | `/api/packmate/bookings` | Create booking |
| GET | `/api/packmate/bookings/user?user_id=` | Get bookings by user |
| GET | `/api/packmate/bookings/:id` | Get booking by ID (with items) |
| PUT | `/api/packmate/bookings/:id/status` | Update status (Pending, Packing, Transit, Delivered) |
| POST | `/api/packmate/bookings/items` | Add booking items |
| POST | `/api/packmate/payments` | Store payment (dummy success) |
| GET | `/api/packmate/payments?booking_id=` | Get payments by booking |
| POST | `/api/packmate/reviews` | Add review & rating |
| GET | `/api/packmate/reviews?company_id=` | Get reviews by company |
| POST | `/api/packmate/chat` | Send message |
| GET | `/api/packmate/chat?booking_id=` | Get messages by booking |
| POST | `/api/packmate/estimate/cost` | Estimate cost (distance_km, item_count, truck_type) |
| GET | `/api/packmate/estimate/distance?from_lat=&from_lng=&to_lat=&to_lng=` | Distance (Haversine) |
| POST | `/api/packmate/estimate/images` | Upload images (multipart), returns image_count, estimated_boxes, truck_type |

### Admin (`/api/admin/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | All users |
| GET | `/api/admin/companies` | All companies |
| PUT | `/api/admin/companies/:id/approval` | Approve (1) / Reject (2) |
| GET | `/api/admin/bookings` | All bookings |
| GET | `/api/admin/payments` | All payments |
| GET | `/api/admin/analytics` | Counts: totalUsers, totalCompanies, totalBookings, totalRevenue, totalPayments, totalReviews |
| GET | `/api/admin/reviews` | All reviews |

---

## Frontend (connected)

| Route | Component | Backend |
|-------|-----------|--------|
| `/` | Home | – |
| `/estimate` | Estimate (image upload, cost/boxes/truck) | estimate/cost, estimate/images |
| `/companies` | Companies (list, filter, compare, Book) | companies |
| `/book?companyId=&companyName=` | Book (create booking) | bookings, bookings/items |
| `/my-bookings` | My Bookings (list) | bookings/user |
| `/booking/:id` | Booking detail (tracker, chat, pay, review) | bookings/:id, chat, payments, reviews |
| `/signup` | Signup | addUser |
| `/login` | Login | userLogin |
| `/about`, `/contact` | Static | – |
| `/admin/login` | Admin login | adminLogin |
| `/admin/dashboard` | Dashboard (stats) | admin/analytics |
| `/admin/users` | Users table | admin/users |
| `/admin/companies` | Companies (Approve/Reject) | admin/companies, admin/companies/:id/approval |
| `/admin/bookings` | Bookings table | admin/bookings |
| `/admin/payments` | Payments table | admin/payments |

---

## Tech notes

- No password hashing; no JWT. User/admin stored in `localStorage` after login.
- Chat is poll-based (no WebSockets).
- Estimation is rule-based (no ML). Truck size from box count; cost from distance + boxes + truck type.
- Image upload: stored in `Backend/uploads/`; response returns count and suggested boxes/truck.
