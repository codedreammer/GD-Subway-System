# 🚇 GD Subway – Smart Campus Marketplace & Management System

A full-stack **smart campus marketplace and service management platform** designed to make everyday student services faster, more organized, and queue-free.

GD Subway connects **Students, Vendors, Service Providers, and Admins** through a single platform with role-based access, order management, queue management, and real-time status updates.

---

## 📌 Overview

**GD Subway** is a campus-focused digital platform that brings multiple student services into one place.

Students can:

* 🛒 Browse and order food
* 📦 Track their orders
* 💇 Book grooming/salon services
* 🎟️ Join and track service queues
* 📱 Monitor service/order status in real time

Vendors and service providers can manage their services, orders, queues, and availability, while administrators can monitor and manage the complete platform.

---

## 🎯 Core Features

### 👨‍🎓 Student

#### 🛒 Food Ordering

* Browse available food items
* View item details and prices
* Add items to cart
* Place orders
* View order history
* Track order status

**Order Flow:**

```text
Pending → Preparing → Completed
```

#### 💇 Grooming & Salon Services

* Browse available grooming services
* Select available service providers
* Join the service queue
* Track queue position
* Monitor service status

**Queue Flow:**

```text
Waiting → In Queue → Serving → Completed
```

The grooming module uses a **FIFO (First In, First Out)** queue system to maintain fair service order.

---

### 🧑‍🍳 Vendors

* Add food items
* Edit menu items
* Delete menu items
* Manage item availability
* View incoming orders
* Accept orders
* Update order status
* Manage active orders

---

### 💇 Service Providers

* Manage available grooming services
* View assigned customers
* Manage service queue
* Accept/serve customers
* Update service status
* Complete customer services

---

### 🛠 Admin

* Manage students
* Manage vendors
* Manage service providers
* Manage user roles
* Monitor platform activity
* Control access
* Monitor orders and services

---

## 🔄 Food Ordering Workflow

```text
Student
   ↓
Browse Shop
   ↓
Select Items
   ↓
Add to Cart
   ↓
Place Order
   ↓
Order Stored in Database
   ↓
Total Bill Calculated
   ↓
Vendor Receives Order
   ↓
Vendor Accepts Order
   ↓
Pending → Preparing
   ↓
Order Prepared
   ↓
Completed
```

---

## 🔄 Grooming Service Workflow

```text
Student
   ↓
Select Grooming Service
   ↓
Select Service Provider
   ↓
Join Queue
   ↓
Queue Position Assigned
   ↓
Waiting
   ↓
Service Provider Starts Service
   ↓
Serving
   ↓
Service Completed
```

### FIFO Queue System

The grooming queue follows:

> **First In → First Out**

This ensures that students who join the queue earlier are served before students who join later.

---

## ⚡ Real-Time Updates

The system is designed to provide real-time status visibility.

Examples:

* Order status changes
* Vendor order acceptance
* Food preparation status
* Grooming queue position
* Service status
* Completed orders/services

This reduces the need for students to repeatedly check with vendors or service providers.

---

## 🔐 Role-Based Access

GD Subway uses role-based access control.

| Role                | Access                        |
| ------------------- | ----------------------------- |
| 👨‍🎓 Student       | Orders, Cart, Services, Queue |
| 🧑‍🍳 Vendor        | Menu & Food Orders            |
| 💇 Service Provider | Services & Queue              |
| 🛠 Admin            | Platform Management           |

Each user gets access only to the functionality relevant to their role.

---

## ⚙️ Tech Stack

| Category         | Technology                          |
| ---------------- | ----------------------------------- |
| Frontend         | Next.js (App Router)                |
| Styling          | Tailwind CSS                        |
| Backend          | Next.js Server Actions / API Routes |
| Database         | Supabase PostgreSQL                 |
| Authentication   | Supabase Auth                       |
| State Management | Zustand                             |
| Real-Time        | Supabase Realtime                   |
| Version Control  | Git & GitHub                        |

---

## 🏗 Project Structure

```text
src/
 ├── app/            # Pages & routes
 ├── components/     # Reusable UI components
 ├── hooks/          # Custom React hooks
 ├── lib/            # Supabase client & utilities
 ├── services/       # Business logic
 ├── store/          # Zustand state management
 └── utils/          # Helper functions
```

---

## 🚀 Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/codedreammer/GD-Subway-System.git
cd GD-Subway-System
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Setup Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_url
SUPABASE_SERVICE_ROLE_KEY=your_secret_key
```

⚠️ **Never commit `.env.local` or expose your Supabase service-role key.**

### 4️⃣ Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔑 Demo Login Credentials

> ⚠️ **Demo accounts only.** These credentials are provided for testing/demo purposes. Do not use these passwords for production accounts.

### 👨‍🎓 Student

| Account   | Email                  | Password |
| --------- | ---------------------- | -------- |
| Student 1 | `2415000002@gla.ac.in` | `GLA@24` |
| Student 2 | `2415000155@gla.ac.in` | `GLA24S` |

**Default Student Password:** `GLA@123`

### 🧑‍🍳 Vendor

| Account  | Email               | Password   |
| -------- | ------------------- | ---------- |
| Vendor 1 | `vendor@test.com`   | `BkEV9JUY` |
| Vendor 2 | `manoj12@gmail.com` | `vendor26` |

### 🛠 Admin

| Account | Email             | Password  |
| ------- | ----------------- | --------- |
| Admin   | `admin@gla.ac.in` | `admin24` |

### 💇 Service Provider

| Account      | Email                  | Password       |
| ------------ | ---------------------- | -------------- |
| Male Salon   | `male.salon@gla.com`   | `D5wMXxZCVJck` |
| Female Salon | `female.salon@gla.com` | `VGmNGxi%yD91` |

---

## 🔐 Security

* Authentication is handled using Supabase Auth.
* Environment variables are stored in `.env.local`.
* Supabase service-role credentials must remain server-side.
* Role-based access prevents unauthorized functionality.
* Demo credentials should never be reused for production accounts.

---

## 📊 System Architecture

```text
                    ┌─────────────────┐
                    │     Student     │
                    └────────┬────────┘
                             │
                 ┌───────────┴───────────┐
                 │                       │
                 ▼                       ▼
          ┌─────────────┐        ┌──────────────┐
          │ Food Shop   │        │  Grooming    │
          │   Module    │        │   Module     │
          └──────┬──────┘        └──────┬───────┘
                 │                      │
                 ▼                      ▼
          ┌─────────────┐        ┌──────────────┐
          │   Orders    │        │ Queue System │
          └──────┬──────┘        └──────┬───────┘
                 │                      │
                 └──────────┬───────────┘
                            ▼
                    ┌───────────────┐
                    │   Supabase    │
                    │  PostgreSQL   │
                    └───────┬───────┘
                            │
                            ▼
                    ┌───────────────┐
                    │ Vendor/Admin/  │
                    │Service Provider│
                    └───────────────┘
```

---

## 📈 Future Enhancements

* 💳 Online payment integration
* 🔔 Push notifications
* 📱 Dedicated mobile application
* 📊 Advanced analytics dashboard
* 🤖 AI-based recommendations
* ⭐ Rating & review system
* 📅 Appointment scheduling
* 🧾 Digital invoices
* 📈 Vendor/service-provider analytics

---

## 👥 Team

* **Akshay Anand** — Team Lead
* Abhishek Yadav
* Abhishek Kumar
* Abhishek Kumar Nagar
* Ashwin

---

## 📌 Contribution Workflow

1. Create a new branch

```bash
git checkout -b feature/your-feature
```

2. Make your changes

3. Commit your changes

```bash
git add .
git commit -m "Add your feature"
```

4. Push the branch

```bash
git push origin feature/your-feature
```

5. Create a Pull Request → `dev`

6. Review and merge

---

## ⭐ Why GD Subway?

* 🚫 Reduces long campus queues
* ⚡ Makes food ordering faster
* 💇 Digitizes grooming/service queues
* 🔄 Provides real-time order and service status
* 🎟️ Fair FIFO-based queue management
* 🔐 Role-based platform access
* 🏫 Designed specifically for campus requirements
* 💻 Built using modern full-stack technologies
* 🔧 Scalable architecture for additional campus services

---

## 📄 License

This project is developed for **educational and campus innovation purposes**.

---

## 🙌 Acknowledgements

* Next.js
* Supabase
* Tailwind CSS
* Zustand
* GitHub
* GLA University
