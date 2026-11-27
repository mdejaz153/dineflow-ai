# DineFlow

**AI-Powered Restaurant Management & Smart Dining Platform**

DineFlow is a full-stack restaurant management system designed to connect customers, chefs, waiters, inventory staff, and managers through a unified platform.

Along with core restaurant operations, DineFlow includes AI-powered food recommendations, allergen-aware suggestions, nutrition intelligence, market price insights, reservation management, inventory monitoring, verified customer reviews, and food photo uploads.

---

## ✨ Key Features

### 👤 Customer

- Browse restaurant menu
- Add items to cart
- Place orders
- Track live order status
- View complete order history
- Reserve restaurant tables
- Track reservation status
- AI-powered food recommendations
- Budget-based recommendations
- Vegetarian / non-vegetarian filtering
- Preparation-time filtering
- Allergen-aware food suggestions
- Nutrition information
- Food intelligence and market comparison
- Verified customer reviews
- 1–5 star ratings
- Review photo uploads
- Review status tracking

---

### 🤖 DineFlow AI Food Assistant

Customers can describe what they want using natural language.

Example:

```text
Bhai mujhe ₹300 ke andar veg mein kuch chahiye,
dairy nahi kha sakta.
```

DineFlow extracts:

```text
Budget: ₹300
Preference: VEG
Avoid: DAIRY
```

The recommendation engine then checks the real restaurant menu, prices, preparation times, recipes, and configured allergens before recommending suitable dishes.

### AI Provider Fallback Architecture

```text
Customer Request
      ↓
Groq
      ↓ fallback
Google Gemini
      ↓ fallback
OpenRouter
      ↓ fallback
OpenAI
      ↓ fallback
DineFlow Local Parser
      ↓
Recommendation Engine
      ↓
Restaurant Menu + Recipes + Allergens
```

The local parser ensures that basic recommendation functionality remains available even when external AI providers are unavailable.

---

## 🧠 Smart Recommendation Engine

Recommendations can consider:

- Customer budget
- VEG / NON_VEG preference
- Maximum preparation time
- Selected allergens
- Dish availability
- Recipe configuration
- Menu pricing

DineFlow does not intentionally recommend a dish when it conflicts with an explicitly selected allergen restriction.

> Allergen information is derived from configured recipe ingredients. Cross-contact, supplier substitutions, and incomplete recipe information may not be represented. Customers with allergies should confirm with restaurant staff.

---

## ⚠️ Allergen Intelligence

DineFlow supports configured ingredient allergens including:

- Dairy
- Gluten
- Peanut
- Tree Nut
- Egg
- Soy
- Sesame
- Shellfish
- Fish

Allergens are connected to inventory ingredients and automatically propagated through configured dish recipes.

Example:

```text
Mozzarella
   ↓
DAIRY
   ↓
Veg Supreme Pizza Recipe
   ↓
Dish contains DAIRY
```

This information is also used by the recommendation engine.

---

## 🍽️ Food Intelligence

DineFlow combines restaurant data with external food information.

### Market Intelligence

External restaurant menu information can be used to estimate:

- Market price
- Minimum price
- Maximum price
- Average price
- Restaurant price position
- Vegetarian classification

Market data source:

**IndiaRestros**

Example:

```text
Our Price:      ₹349
Market Average: ₹199
Position:       Above Market
```

---

### Nutrition Intelligence

Nutrition estimates are retrieved using:

**USDA FoodData Central**

Available nutrition information may include:

- Calories
- Protein
- Carbohydrates
- Fat
- Fiber
- Sugar
- Sodium

DineFlow performs food matching before presenting the closest available nutrition reference.

Nutrition values are estimates and may differ from the restaurant's exact recipe.

---

## ⭐ Verified Customer Reviews

Customers can review dishes from completed restaurant orders.

Review verification flow:

```text
Customer
   ↓
SERVED Order
   ↓
Ordered Dish Verification
   ↓
1–5 Star Rating
   ↓
Comment
   ↓
Optional Photo
   ↓
PENDING Review
   ↓
Manager Moderation
   ↓
APPROVED / REJECTED
```

A customer cannot submit multiple reviews for the same dish from the same order.

The same dish can be reviewed again when purchased through a different served order.

---

## 📸 Review Photo Uploads

Review photos are uploaded through the DineFlow backend and stored using:

**Cloudinary**

Supported formats:

- JPG / JPEG
- PNG
- WEBP

Maximum upload size:

**15 MB**

Only the secure Cloudinary image URL is stored in the database.

---

## 👨‍🍳 Kitchen Operations

Chef functionality includes:

- View incoming kitchen orders
- Accept orders
- Start preparation
- View preparation time
- Mark orders ready
- Kitchen ticket view
- Recipe-based preparation workflow

Order lifecycle:

```text
PENDING
   ↓
ACCEPTED
   ↓
PREPARING
   ↓
READY
   ↓
SERVED
```

---

## 🧑‍🍳 Waiter Operations

Waiter functionality includes:

- View ready orders
- Mark orders served
- Manage reservations
- Seat customers
- Complete visits
- Coordinate table availability

---

## 🪑 Reservation Management

Customers can:

- Check available tables
- Select date and time
- Select guest count
- Book tables
- View reservations
- Cancel reservations

Restaurant staff can manage the reservation lifecycle:

```text
CONFIRMED
   ↓
SEATED
   ↓
COMPLETED
```

Other supported states:

```text
CANCELLED
NO_SHOW
```

Table states include:

```text
AVAILABLE
RESERVED
OCCUPIED
CLEANING
DISABLED
```

---

## 📦 Inventory Management

DineFlow provides inventory functionality for restaurant ingredients.

Features include:

- Current stock tracking
- Minimum stock thresholds
- Stock-in transactions
- Waste tracking
- Consumption tracking
- Inventory adjustments
- Low-stock alerts
- Reorder requests
- Procurement workflow

---

## 🛒 Procurement Workflow

```text
Inventory Staff
      ↓
Creates Reorder Request
      ↓
PENDING
      ↓
Manager Review
   ↙       ↘
APPROVED   REJECTED
   ↓
Supplier Delivery
   ↓
RECEIVED
   ↓
Inventory Updated
```

---

## 📊 Analytics

DineFlow includes operational and inventory analytics such as:

- Consumption analytics
- Waste analytics
- Inventory alerts
- Demand forecasting
- Operational analytics

---

## 👨‍💼 Manager / Admin

Manager functionality includes:

- Menu management
- Category management
- Staff management
- Table management
- Inventory management
- Recipe management
- Procurement approval
- Operational analytics
- Food intelligence
- Review moderation

---

# 🏗️ Technology Stack

## Frontend

- React
- Vite
- JavaScript
- Axios
- CSS

## Backend

- Node.js
- Express.js
- JavaScript
- REST APIs
- JWT Authentication

## Database

- PostgreSQL
- Prisma ORM

## AI

- Groq
- Google Gemini
- OpenRouter
- OpenAI
- DineFlow Local Parser

## External Services

- USDA FoodData Central
- IndiaRestros
- Cloudinary

---

# 📁 Project Structure

```text
dineflow-ai/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── chef/
│   │   │   ├── customer/
│   │   │   ├── inventory/
│   │   │   └── waiter/
│   │   │
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── index.css
│   │
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   │
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

---

# ⚙️ Installation

## 1. Clone Repository

```bash
git clone https://github.com/mdejaz153/dineflow-ai.git
cd dineflow-ai
```

---

## 2. Install Backend Dependencies

```bash
cd server
npm install
```

---

## 3. Configure Environment Variables

Create:

```text
server/.env
```

Configure the environment variables required by your installation.

Example structure:

```env
DATABASE_URL=

JWT_SECRET=

USDA_API_KEY=

GROQ_API_KEY=
GROQ_MODEL=

GEMINI_API_KEY=
GEMINI_MODEL=

OPENROUTER_API_KEY=
OPENROUTER_MODEL=

OPENAI_API_KEY=
OPENAI_MODEL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Never commit real API keys or secrets to GitHub.

---

## 4. Configure Database

```bash
npx prisma generate
npx prisma migrate dev
```

---

## 5. Start Backend

```bash
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

---

## 6. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

---

## 7. Start Frontend

```bash
npm run dev
```

Frontend normally runs on:

```text
http://localhost:5173
```

---

# 🔐 User Roles

DineFlow supports:

```text
CUSTOMER
CHEF
WAITER
INVENTORY_STAFF
MANAGER
```

Role-based middleware protects backend operations and dashboards.

---

# 🔄 Core Restaurant Workflow

```text
Customer
   ↓
Menu / DineFlow AI
   ↓
Cart
   ↓
Order
   ↓
Chef
   ↓
Kitchen Preparation
   ↓
READY
   ↓
Waiter
   ↓
SERVED
   ↓
Verified Customer Review
```

Inventory operates alongside this workflow:

```text
Recipes
   ↓
Ingredients
   ↓
Inventory Consumption
   ↓
Low Stock Detection
   ↓
Procurement
```

---

# 🛡️ Security & Reliability

DineFlow includes:

- JWT authentication
- Role-based authorization
- Backend input validation
- Verified-order review validation
- Review moderation
- Image type validation
- Image upload size limits
- AI provider fallback
- Local AI parsing fallback
- Allergen-aware filtering
- Environment-based secret management

---

# ⚠️ Important Disclaimers

### Nutrition

Nutrition values are estimates based on external food databases and may differ from the restaurant's actual recipe.

### Market Data

External menu prices may change and should not be treated as guaranteed current restaurant prices.

### Allergens

Allergen filtering uses configured recipe ingredients only. Cross-contact, supplier substitutions, and incomplete recipe information may not be represented.

Customers with food allergies should always confirm with restaurant staff.

### AI Recommendations

AI is used to interpret customer preferences. Final recommendations are generated against DineFlow's restaurant data and configured business rules.

---

# 🚀 Future Improvements

Potential future improvements include:

- Advanced customer review gallery
- Manager review moderation dashboard
- Personalized recommendations using order history
- Dish popularity ranking
- Improved meal-vs-drink intent detection
- Multiple review photos
- Real-time notifications
- Advanced forecasting
- Supplier integrations
- Production deployment
- Mobile application

---

# 👨‍💻 Developer

**MD Ejaz**

B.Tech Computer Science & Engineering

---

## DineFlow

**Restaurant operations. Smarter dining. One connected experience.**