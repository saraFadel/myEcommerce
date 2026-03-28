import { IProduct } from "./product.model";
import { IUser } from "./user.model";

export interface IOrderItem{
    product: IProduct,
    quantity: number,
    price: number
}

export interface IOrder{
    _id: string,
    userId: IUser,
    items: IOrderItem[],
    totalAmount: number,
    status: 'Pending' | 'Prepared' | 'Shipped' | 'Delivered' | 'Rejected' | 'Cancelled by User' | 'Cancelled by Admin';
    createdAt: string; 
    updatedAt: string;
}

export interface IOrderPayload {
  items: {
    productId: string;
    quantity: number;
  }[];
  address: string;
}

export interface IOrderRes{
    message: string,
    data: IOrder
}


export interface IOrderListRes{
    message: string,
    data: IOrder[]
}
