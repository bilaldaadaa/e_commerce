# E-commerce Database Schema Documentation

## 📋 Overview

This is a comprehensive e-commerce database schema built with Prisma ORM for a PostgreSQL database. The schema supports a full-featured online store with user management, product catalog, shopping cart, favorites, and promotional offers.

## 🏗️ Database Structure

### 🎯 Core Entities

#### 1. **Users** (`User`)

- **Purpose**: Customer and admin management
- **Key Fields**: `id`, `name`, `email`, `password`, `address`, `role`
- **Relationships**: Cart, Favorites
- **Roles**: ADMIN, USER

#### 2. **Products** (`Product`)

- **Purpose**: Product catalog management
- **Key Fields**: `id`, `name`, `description`, `price`, `stock`
- **Relationships**: Images, Cart Items, Favorites, Offers
- **Features**: Multiple images per product, stock tracking

#### 3. **Shopping Cart** (`Cart` & `CartItem`)

- **Purpose**: User shopping cart functionality
- **Structure**: One cart per user, multiple items per cart
- **Features**: Quantity tracking, unique product per cart

#### 4. **Favorites** (`Favorite`)

- **Purpose**: User wishlists/saved items
- **Structure**: Many-to-many relationship between users and products
- **Features**: Personalized product saving

#### 5. **Promotional Offers** (`Offer` & `OfferProduct`)

- **Purpose**: Discount and promotional system
- **Types**: Percentage and fixed amount discounts
- **Features**: Time-based offers, product-specific promotions

## 🔄 Relationships

```mermaid
graph TD
    User --> Cart
    User --> Favorite
    Product --> ProductImage
    Product --> CartItem
    Product --> Favorite
    Product --> OfferProduct
    Cart --> CartItem
    Offer --> OfferProduct
```

## 💡 Suggested Features to Implement

### 🛒 **Enhanced Shopping Experience**

1. **Order Management System**

   ```sql
   -- Suggested: Add Order and OrderItem models
   -- Features: Order tracking, status updates, order history
   ```

2. **Product Categories**

   ```sql
   -- Suggested: Add Category model
   -- Features: Product organization, filtering, navigation
   ```

3. **Product Reviews & Ratings**
   ```sql
   -- Suggested: Add Review model
   -- Features: Customer feedback, rating system, review moderation
   ```

### 🎯 **Advanced Features**

4. **Inventory Management**

   ```sql
   -- Suggested: Add Supplier and Inventory models
   -- Features: Stock alerts, supplier management, reorder points
   ```

5. **Customer Segmentation**

   ```sql
   -- Suggested: Add CustomerGroup model
   -- Features: VIP customers, loyalty programs, targeted marketing
   ```

6. **Analytics & Reporting**
   ```sql
   -- Suggested: Add SalesReport model
   -- Features: Sales analytics, popular products, revenue tracking
   ```

### 🔧 **Technical Enhancements**

7. **Search & Filtering**

   - Implement full-text search on products
   - Add filtering by price range, categories, ratings

8. **Caching System**

   - Redis integration for product catalog
   - Session management optimization

9. **API Enhancements**
   - Pagination for product listings
   - Rate limiting for API endpoints
   - Image optimization and CDN integration

## 🚀 Implementation Priority

### **Phase 1: Essential Features** (High Priority)

1. ✅ User Authentication & Registration
2. ✅ Product Catalog
3. ✅ Shopping Cart
4. ✅ Favorites System
5. ✅ Basic Offers System

### **Phase 2: Business Logic** (Medium Priority)

1. Order Management System
2. Product Categories
3. Customer Reviews & Ratings
4. Inventory Management

### **Phase 3: Advanced Features** (Low Priority)

1. Customer Segmentation
2. Analytics & Reporting
3. Advanced Search
4. Performance Optimization

## 📊 Database Queries Examples

### Get User's Cart with Products

```sql
SELECT
    c.id as cart_id,
    p.name as product_name,
    p.price,
    ci.quantity,
    (p.price * ci.quantity) as total_price
FROM Cart c
JOIN CartItem ci ON c.id = ci.cartId
JOIN Product p ON ci.productId = p.id
WHERE c.userId = ?
```

### Get Active Offers for a Product

```sql
SELECT
    o.title,
    o.discountType,
    o.discountValue,
    o.startDate,
    o.endDate
FROM Offer o
JOIN OfferProduct op ON o.id = op.offerId
WHERE op.productId = ?
AND NOW() BETWEEN o.startDate AND o.endDate
```

### Get User's Favorite Products

```sql
SELECT
    p.id,
    p.name,
    p.price,
    p.stock
FROM Product p
JOIN Favorite f ON p.id = f.productId
WHERE f.userId = ?
```

## 🔧 Development Commands

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Open Prisma Studio (GUI)
npx prisma studio
```

## 📝 Notes

- **Security**: Passwords should be hashed before storing
- **Validation**: Use Zod schemas for API validation
- **Performance**: Consider indexing on frequently queried fields
- **Scalability**: Plan for horizontal scaling with read replicas
- **Backup**: Implement regular database backups

## 🤝 Contributing

When adding new features:

1. Update the Prisma schema
2. Run migrations
3. Update API endpoints
4. Add validation schemas
5. Test thoroughly

---

**Last Updated**: January 2026
**Database**: PostgreSQL with Prisma ORM
**Framework**: Next.js with TypeScript
