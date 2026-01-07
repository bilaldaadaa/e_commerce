
// prodect
import z from "zod";
export const createProduect = z.object({
    name: z.string().min(2, " must be more than 2 char").max(50, "must be less than 50"),
    price: z.number().positive("must be positive"),
    stock: z.number().positive("must be positive"),
    description: z.string().min(10, "must be more than 10 char").max(100, "must be less than 100 char")
})

export type ProductCreateInput = z.infer<typeof createProduect>;


export const productUpdate = createProduect.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided to update" }
);
export type ProductUpdateInput = z.infer<typeof productUpdate>

// login && register

export const login = z.object({
    email: z.string().email("invaled email format"),
    password: z.string().min(8, "password must be 8 at least").max(100, "Password too long")
})
export type LoginInput = z.infer<typeof login>;

export const register = z.object({
    name: z.string().min(2, "must be more than 2 char"),
    email: z.string().email("invaled email format"),
    password: z.string().min(8, "must be at least 8 char").max(100, "too long")
})


// offer 


export const createOffer = z.object({
    title: z.string().min(2, "must be more than 2 char").max(100, "must be less than 100 char"),
    description: z.string().min(10, "must be more than 10 char"),
    discountType: z.enum(["PERCENT", "FIXED"]),
    discountValue: z.number().max(100, { message: "Value must be 100 or less" }),
    startDate: z.string().transform(val => new Date(val)),
    endDate: z.string().transform(val => new Date(val)),
    productIds: z.array(z.number()).min(1, "must include at least one product")
}).refine(
    (data) => data.endDate > data.startDate,
    { message: "endDate must be after startDate", path: ["endDate"] }
)

export type OfferCreateInput = z.infer<typeof createOffer>;




export const OfferUpdate = createProduect.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided to update" }
);

export type OfferUpdateInput = z.infer<typeof productUpdate>

// cart

export const addToCart = z.object({
    productId: z.number().int().positive("Product ID must be a positive integer"),
    quantity: z.number().int().positive("Quantity must be a positive integer")
})

export type AddToCartInput = z.infer<typeof addToCart>

export const updateCartItem = z.object({
    productId: z.number().int().positive("Product ID must be a positive integer"),
    quantity: z.number().int().positive("Quantity must be a positive integer")
})

export type UpdateCartItemInput = z.infer<typeof updateCartItem>

export const removeFromCart = z.object({
    productId: z.number().int().positive("Product ID must be a positive integer")
})

export type RemoveFromCartInput = z.infer<typeof removeFromCart>