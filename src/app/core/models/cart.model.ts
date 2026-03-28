import { IProduct } from "./product.model";

export interface ICartItem{
    productDetails:IProduct,
    quantity: number,
    price: number
}

export interface ICart{
    _id: string,
    userId: string,
    products: ICartItem[],
    totalPrice: number
}

export interface ICartRes{
    message: string,
    data: ICart
}

interface IMessageRes {
  message: string;
}